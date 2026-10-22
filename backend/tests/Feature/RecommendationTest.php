<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class RecommendationTest extends TestCase
{
    use RefreshDatabase;

    private function learner(?string $goal = null): User
    {
        $user = User::factory()->create(['role' => 'user']);
        $user->profile()->create(['learning_goal' => $goal, 'onboarding_completed' => true]);

        return $user;
    }

    private function country(string $slug): Country
    {
        return Country::create(['name' => ucfirst($slug), 'slug' => $slug, 'is_published' => true]);
    }

    private function journey(Country $country, string $category, int $order = 1, array $attributes = []): Journey
    {
        $category = Category::firstOrCreate(['slug' => $category], ['name' => $category]);

        return Journey::create(array_merge([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Journey '.Journey::count(), 'sort_order' => $order,
            'is_published' => true, 'is_required' => false,
        ], $attributes));
    }

    private function completeStages(User $user, Journey $journey): void
    {
        $lesson = Lesson::create(['journey_id' => $journey->id, 'title' => 'Material', 'order' => 1, 'is_required' => true, 'is_published' => true]);
        UserLessonProgress::create(['user_id' => $user->id, 'lesson_id' => $lesson->id, 'completed_at' => now()]);
        UserJourneyProgress::updateOrCreate(['user_id' => $user->id, 'journey_id' => $journey->id], ['status' => 'completed', 'practice_completed_at' => now(), 'completed_at' => now()]);
        $scenario = Scenario::create(['journey_id' => $journey->id, 'title' => 'Mission', 'is_published' => true]);
        UserScenarioAttempt::create(['user_id' => $user->id, 'scenario_id' => $scenario->id, 'is_completed' => true, 'completed_at' => now()]);
        $quiz = Quiz::create(['journey_id' => $journey->id, 'title' => 'Quiz', 'is_published' => true]);
        QuizAttempt::create(['user_id' => $user->id, 'quiz_id' => $quiz->id, 'is_passed' => true, 'completed_at' => now()]);
    }

    public function test_recommendations_require_authentication(): void
    {
        $this->getJson('/api/me/recommendations')->assertUnauthorized();
    }

    #[TestWith(['study', 'school-life'])]
    #[TestWith(['travel', 'shopping'])]
    #[TestWith(['friends', 'first-meeting'])]
    #[TestWith(['cultural_exploration', 'dining'])]
    public function test_saved_goal_ranks_matching_seed_categories_first(string $goal, string $category): void
    {
        $this->seed(CategorySeeder::class);
        $user = $this->learner($goal);
        $country = $this->country('japan');
        $this->journey($country, 'unmapped', 0);
        foreach (['school-life', 'shopping', 'first-meeting', 'dining'] as $slug) {
            $this->journey($country, $slug, 10);
        }

        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonPath('data.learningGoal', $goal)
            ->assertJsonPath('data.items.0.journey.category.slug', $category)
            ->assertJsonPath('data.items.0.reasons', ['learning_goal'])
            ->assertJsonPath('data.items.0.goal', $goal)
            ->assertJsonPath('data.items.0.action', 'start');
    }

    public function test_changing_saved_goal_changes_order_and_unmapped_categories_never_claim_a_match(): void
    {
        $user = $this->learner('study');
        $country = $this->country('japan');
        $shopping = $this->journey($country, 'shopping');
        $school = $this->journey($country, 'school-life');
        $unknown = $this->journey($country, 'new-admin-category');
        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonPath('data.items.0.journey.id', $school->id);
        $user->profile->update(['learning_goal' => 'travel']);

        $this->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonPath('data.items.0.journey.id', $shopping->id)
            ->assertJsonPath('data.items.1.goal', null)
            ->assertJsonPath('data.items.1.reasons', ['explore'])
            ->assertJsonPath('data.items.2.journey.id', $unknown->id)
            ->assertJsonPath('data.items.2.reasons', ['explore']);
    }

    public function test_saved_interests_change_order_and_only_matching_cultures_get_the_reason(): void
    {
        $user = $this->learner();
        $japan = $this->country('japan');
        $korea = $this->country('korea');
        $earlier = $this->journey($japan, 'dining', 0);
        $interested = $this->journey($korea, 'dining', 10);
        $user->cultureInterests()->sync([$korea->id]);

        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonPath('data.items.0.journey.id', $interested->id)
            ->assertJsonPath('data.items.0.reasons', ['culture_interest'])
            ->assertJsonPath('data.items.0.goal', null)
            ->assertJsonPath('data.items.1.journey.id', $earlier->id)
            ->assertJsonPath('data.items.1.reasons', ['explore']);
    }

    public function test_equal_ranks_use_sort_order_then_id_and_return_the_existing_journey_resource(): void
    {
        $user = $this->learner();
        $country = $this->country('japan');
        $later = $this->journey($country, 'dining', 9);
        $first = $this->journey($country, 'dining', 2);
        $second = $this->journey($country, 'dining', 2);
        $response = $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk();

        $this->assertSame([$first->id, $second->id, $later->id], collect($response->json('data.items'))->pluck('journey.id')->all());
        $response->assertJsonPath('data.items.0.journey.country.slug', 'japan')
            ->assertJsonPath('data.items.0.journey.category.slug', 'dining')
            ->assertJsonPath('data.items.0.actionUrl', '/journeys/'.$first->slug)
            ->assertJsonPath('data.items.0.journey.lessonCount', 0);
        $this->assertSame($response->json(), $this->getJson('/api/me/recommendations')->assertOk()->json());
    }

    public function test_completed_journeys_are_excluded_and_in_progress_is_continue_not_new(): void
    {
        $user = $this->learner();
        $country = $this->country('japan');
        $completed = $this->journey($country, 'dining');
        $continuing = $this->journey($country, 'shopping', 5);
        $new = $this->journey($country, 'school-life');
        UserJourneyProgress::create(['user_id' => $user->id, 'journey_id' => $completed->id, 'status' => 'completed']);
        UserJourneyProgress::create(['user_id' => $user->id, 'journey_id' => $continuing->id, 'status' => 'in_progress']);

        $response = $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0.journey.id', $continuing->id)
            ->assertJsonPath('data.items.0.action', 'continue')
            ->assertJsonPath('data.items.0.actionUrl', '/journeys/'.$continuing->slug.'/materials')
            ->assertJsonPath('data.items.1.journey.id', $new->id)
            ->assertJsonPath('data.items.1.action', 'start');
        $this->assertNotContains($completed->id, collect($response->json('data.items'))->pluck('journey.id')->all());
        $this->assertDatabaseCount('user_journey_progress', 2);
        $this->assertDatabaseCount('xp_transactions', 0);
    }

    public function test_active_incomplete_culture_filters_other_cultures_and_prioritizes_current_over_goal(): void
    {
        $user = $this->learner('study');
        $active = $this->country('japan');
        $other = $this->country('korea');
        $user->profile->update(['active_country_id' => $active->id]);
        $user->cultureInterests()->sync([$other->id]);
        $current = $this->journey($active, 'dining', 1, ['is_required' => true]);
        $locked = $this->journey($active, 'school-life', 2, ['is_required' => true]);
        $this->journey($other, 'school-life', 0, ['is_required' => true]);

        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0.journey.id', $current->id)
            ->assertJsonPath('data.items.0.reasons', ['active_culture'])
            ->assertJsonPath('data.items.0.goal', null)
            ->assertJsonPath('data.items.0.action', 'start')
            ->assertJsonPath('data.items.1.journey.id', $locked->id)
            ->assertJsonPath('data.items.1.reasons', ['active_culture', 'learning_goal'])
            ->assertJsonPath('data.items.1.action', 'preview');
    }

    public function test_active_current_journey_continues_at_the_stage_engine_target(): void
    {
        $user = $this->learner();
        $active = $this->country('japan');
        $user->profile->update(['active_country_id' => $active->id]);
        $current = $this->journey($active, 'dining', 1, ['is_required' => true]);
        $lesson = Lesson::create(['journey_id' => $current->id, 'title' => 'Material', 'order' => 1, 'is_published' => true, 'is_required' => true]);
        UserLessonProgress::create(['user_id' => $user->id, 'lesson_id' => $lesson->id, 'completed_at' => now()]);
        UserJourneyProgress::create(['user_id' => $user->id, 'journey_id' => $current->id, 'status' => 'in_progress']);

        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonPath('data.items.0.action', 'continue')
            ->assertJsonPath('data.items.0.actionUrl', '/journeys/'.$current->slug.'/practice');
    }

    public function test_finishing_active_culture_allows_other_cultures_and_excludes_stage_completed_journeys(): void
    {
        $user = $this->learner();
        $active = $this->country('japan');
        $other = $this->country('korea');
        $user->profile->update(['active_country_id' => $active->id]);
        $done = $this->journey($active, 'dining', 1, ['is_required' => true]);
        $next = $this->journey($other, 'dining', 1, ['is_required' => true]);
        $this->completeStages($user, $done);
        UserJourneyProgress::where('journey_id', $done->id)->update(['status' => 'in_progress']);

        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.journey.id', $next->id)
            ->assertJsonPath('data.items.0.action', 'start');
    }

    public function test_empty_or_unpublished_catalogues_and_no_profile_are_safe(): void
    {
        $user = User::factory()->create();
        $country = $this->country('japan');
        $this->journey($country, 'dining', 1, ['is_published' => false]);
        $hidden = $this->country('hidden');
        $hidden->update(['is_published' => false]);
        $this->journey($hidden, 'dining');

        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertExactJson(['data' => ['learningGoal' => null, 'items' => []]]);
    }

    public function test_all_completed_returns_an_empty_list_without_recommending_a_retake(): void
    {
        $user = $this->learner('travel');
        $country = $this->country('japan');
        $journey = $this->journey($country, 'dining');
        UserJourneyProgress::create(['user_id' => $user->id, 'journey_id' => $journey->id, 'status' => 'completed']);

        $this->actingAs($user)->getJson('/api/me/recommendations')->assertOk()
            ->assertExactJson(['data' => ['learningGoal' => 'travel', 'items' => []]]);
    }
}
