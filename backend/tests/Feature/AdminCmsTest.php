<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\Scenario;
use App\Models\ScenarioSituation;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use Database\Seeders\AchievementSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminCmsTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    private function learner(): User
    {
        $user = User::factory()->create(['role' => 'user']);
        $user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        return $user;
    }

    private function country(): Country
    {
        $country = Country::create([
            'name' => 'Japan', 'slug' => 'japan', 'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro', 'sort_order' => 1, 'is_published' => true,
        ]);
        Category::create(['name' => 'First Meeting', 'slug' => 'first-meeting', 'description' => 'Desc']);

        return $country;
    }

    public function test_non_admin_users_are_blocked_from_admin_endpoints(): void
    {
        $this->actingAs($this->learner())
            ->getJson('/api/admin/countries')
            ->assertForbidden();
    }

    public function test_guests_are_unauthorized_on_admin_endpoints(): void
    {
        $this->getJson('/api/admin/countries')->assertUnauthorized();
    }

    public function test_admin_can_crud_countries(): void
    {
        $admin = $this->admin();

        $create = $this->actingAs($admin)->postJson('/api/admin/countries', [
            'name' => 'Thailand',
            'flagEmoji' => '🇹🇭',
            'introduction' => 'Land of smiles.',
            'keyTopics' => ['Respect', 'Hierarchy'],
            'latitude' => 15.87,
            'longitude' => 100.99,
            'sortOrder' => 5,
            'isPublished' => true,
        ]);
        $create->assertCreated()
            ->assertJsonPath('data.name', 'Thailand')
            ->assertJsonPath('data.latitude', 15.87)
            ->assertJsonPath('data.longitude', 100.99);
        $countryId = $create->json('data.id');

        $this->actingAs($admin)->getJson('/api/admin/countries')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Thailand');

        // Clearing the coordinates removes the country from the map only.
        $this->actingAs($admin)->putJson("/api/admin/countries/{$countryId}", [
            'name' => 'Thailand', 'isPublished' => false, 'sortOrder' => 6,
            'latitude' => '', 'longitude' => '',
        ])->assertOk()
            ->assertJsonPath('data.isPublished', false)
            ->assertJsonPath('data.latitude', null)
            ->assertJsonPath('data.longitude', null);

        $this->actingAs($admin)->deleteJson("/api/admin/countries/{$countryId}")
            ->assertNoContent();
    }

    public function test_country_map_coordinates_are_optional_and_validated(): void
    {
        $admin = $this->admin();

        // Coordinates are optional: a country without them is still valid.
        $this->actingAs($admin)->postJson('/api/admin/countries', [
            'name' => 'Vietnam',
            'isPublished' => true,
        ])->assertCreated()
            ->assertJsonPath('data.latitude', null)
            ->assertJsonPath('data.longitude', null);

        // Out-of-range and non-numeric values are rejected.
        $this->actingAs($admin)->postJson('/api/admin/countries', [
            'name' => 'Atlantis', 'latitude' => 120, 'longitude' => 200,
        ])->assertUnprocessable()->assertJsonValidationErrors(['latitude', 'longitude']);

        $this->actingAs($admin)->postJson('/api/admin/countries', [
            'name' => 'Atlantis', 'latitude' => 'north', 'longitude' => 'west',
        ])->assertUnprocessable()->assertJsonValidationErrors(['latitude', 'longitude']);

        // The public payload exposes the coordinates for the explorer map.
        Country::create([
            'name' => 'Thailand', 'slug' => 'thailand', 'flag_emoji' => '🇹🇭',
            'introduction' => 'Intro', 'latitude' => 15.87, 'longitude' => 100.99,
            'sort_order' => 9, 'is_published' => true,
        ]);

        $this->getJson('/api/countries')
            ->assertOk()
            ->assertJsonFragment(['latitude' => 15.87, 'longitude' => 100.99]);
    }

    public function test_admin_can_crud_journeys_with_relations_loaded(): void
    {
        $admin = $this->admin();
        $country = $this->country();
        $category = Category::firstOrFail();

        $create = $this->actingAs($admin)->postJson('/api/admin/journeys', [
            'countryId' => $country->id,
            'categoryId' => $category->id,
            'title' => 'Thai Greetings',
            'description' => 'A journey.',
            'difficulty' => 'beginner',
            'xpReward' => 200,
            'isPublished' => false,
        ]);
        $create->assertCreated()->assertJsonPath('data.country.name', 'Japan');
        $journeyId = $create->json('data.id');

        $this->actingAs($admin)->getJson("/api/admin/journeys/{$journeyId}")
            ->assertOk()
            ->assertJsonPath('data.lessonCount', 0);

        $this->actingAs($admin)->deleteJson("/api/admin/journeys/{$journeyId}")
            ->assertNoContent();
    }

    public function test_a_journey_cannot_be_published_until_it_is_playable(): void
    {
        $admin = $this->admin();
        $country = $this->country();
        $category = Category::firstOrFail();
        $journey = Journey::create([
            'country_id' => $country->id,
            'category_id' => $category->id,
            'title' => 'Empty draft',
            'slug' => 'empty-draft-'.uniqid(),
            'is_published' => false,
            'xp_reward' => 100,
        ]);

        $payload = [
            'countryId' => $country->id,
            'categoryId' => $category->id,
            'title' => 'Empty draft',
            'isPublished' => true,
        ];

        $this->actingAs($admin)
            ->putJson("/api/admin/journeys/{$journey->id}", $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['isPublished']);

        Lesson::create([
            'journey_id' => $journey->id,
            'title' => 'Greetings',
            'order' => 1,
            'content' => 'Hello.',
            'is_published' => true,
        ]);
        $scenario = Scenario::create([
            'journey_id' => $journey->id,
            'title' => 'First meeting',
            'description' => 'Practice.',
            'is_published' => true,
        ]);
        ScenarioSituation::create([
            'scenario_id' => $scenario->id,
            'order' => 1,
            'story_text' => 'You meet a classmate.',
            'is_entry' => true,
        ]);
        $quiz = Quiz::create([
            'journey_id' => $journey->id,
            'title' => 'Final quiz',
            'is_published' => true,
        ]);
        QuizQuestion::create([
            'quiz_id' => $quiz->id,
            'question_text' => 'Which greeting is polite?',
            'order' => 1,
        ]);

        $this->actingAs($admin)
            ->putJson("/api/admin/journeys/{$journey->id}", $payload)
            ->assertOk()
            ->assertJsonPath('data.isPublished', true);
    }

    public function test_admin_can_manage_lesson_expressions_and_insights(): void
    {
        $admin = $this->admin();
        $country = $this->country();
        $category = Category::firstOrFail();
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'J', 'slug' => 'j-'.uniqid(), 'is_published' => true, 'xp_reward' => 50,
        ]);

        $lesson = $this->actingAs($admin)->postJson('/api/admin/lessons', [
            'journeyId' => $journey->id, 'title' => 'Greetings', 'order' => 1, 'content' => 'Hi.',
        ])->assertCreated()->json('data.id');

        $this->actingAs($admin)->postJson("/api/admin/lessons/{$lesson}/expressions", [
            'lessonId' => $lesson, 'originalText' => 'สวัสดี', 'translation' => 'Hello',
            'formality' => 'neutral', 'sortOrder' => 1,
        ])->assertCreated()->assertJsonPath('data.translation', 'Hello');

        $this->actingAs($admin)->postJson("/api/admin/lessons/{$lesson}/insights", [
            'lessonId' => $lesson, 'title' => 'Wai', 'body' => 'The Thai greeting.', 'sortOrder' => 1,
        ])->assertCreated()->assertJsonPath('data.title', 'Wai');

        $this->actingAs($admin)->getJson("/api/admin/lessons/{$lesson}")
            ->assertOk()
            ->assertJsonPath('data.expressionCount', 1)
            ->assertJsonPath('data.cultureInsightCount', 1);
    }

    public function test_admin_can_manage_quiz_questions_with_nested_options(): void
    {
        $admin = $this->admin();
        $country = $this->country();
        $category = Category::firstOrFail();
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'J2', 'slug' => 'j2-'.uniqid(), 'is_published' => true, 'xp_reward' => 50,
        ]);
        $quiz = Quiz::create([
            'journey_id' => $journey->id, 'title' => 'Checkpoint', 'xp_reward' => 50, 'is_published' => true,
        ]);

        $this->actingAs($admin)->postJson("/api/admin/quizzes/{$quiz->id}/questions", [
            'quizId' => $quiz->id,
            'questionText' => 'Pick the polite greeting.',
            'options' => [
                ['optionText' => 'สวัสดี', 'isCorrect' => true, 'explanation' => 'Polite.'],
                ['optionText' => 'หวัดดี', 'isCorrect' => false],
            ],
        ])->assertCreated()->assertJsonPath('data.options.0.isCorrect', true);

        $questionId = QuizQuestion::firstOrFail()->id;

        // Update and remove one option via the nested payload.
        $this->actingAs($admin)->putJson("/api/admin/quizzes/{$quiz->id}/questions/{$questionId}", [
            'quizId' => $quiz->id,
            'questionText' => 'Pick the polite greeting.',
            'options' => [
                ['optionText' => 'สวัสดีครับ', 'isCorrect' => true, 'explanation' => 'Polite, male speaker.'],
            ],
        ])->assertOk()->assertJsonPath('data.options.0.optionText', 'สวัสดีครับ');

        $this->actingAs($admin)->getJson("/api/admin/quizzes/{$quiz->id}")
            ->assertOk()
            ->assertJsonPath('data.questionCount', 1);
    }

    public function test_admin_can_manage_scenarios_situations_and_choices(): void
    {
        $admin = $this->admin();
        $country = $this->country();
        $category = Category::firstOrFail();
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'J3', 'slug' => 'j3-'.uniqid(), 'is_published' => true, 'xp_reward' => 50,
        ]);

        $scenarioId = $this->actingAs($admin)->postJson('/api/admin/scenarios', [
            'journeyId' => $journey->id, 'title' => 'Market', 'isPublished' => true,
        ])->assertCreated()->json('data.id');

        $situationId = $this->actingAs($admin)->postJson("/api/admin/scenarios/{$scenarioId}/situations", [
            'scenarioId' => $scenarioId, 'order' => 1, 'storyText' => 'You enter the market.',
            'characterName' => 'Vendor', 'isEntry' => true,
        ])->assertCreated()->json('data.id');

        $this->actingAs($admin)->postJson("/api/admin/scenarios/{$scenarioId}/situations/{$situationId}/choices", [
            'situationId' => $situationId, 'choiceText' => 'Smile and nod',
            'feedbackTitle' => 'Warm', 'feedbackBody' => 'Friendly.', 'feedbackCategory' => 'great',
            'communicationImpact' => 2, 'nextSituationId' => null,
        ])->assertCreated()->assertJsonPath('data.feedbackCategory', 'great');

        $this->actingAs($admin)->getJson("/api/admin/scenarios/{$scenarioId}")
            ->assertOk()
            ->assertJsonPath('data.situationCount', 1)
            ->assertJsonPath('data.situations.0.choices.0.feedbackTitle', 'Warm');
    }

    public function test_admin_user_management_and_xp_recalculation(): void
    {
        $admin = $this->admin();
        $learner = $this->learner();

        $country = $this->country();
        $category = Category::firstOrFail();
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'J4', 'slug' => 'j4-'.uniqid(), 'is_published' => true, 'xp_reward' => 100,
        ]);
        $lesson = Lesson::create(['journey_id' => $journey->id, 'title' => 'L', 'order' => 1, 'content' => 'c']);
        UserLessonProgress::create(['user_id' => $learner->id, 'lesson_id' => $lesson->id, 'completed_at' => now()]);
        UserJourneyProgress::create([
            'user_id' => $learner->id, 'journey_id' => $journey->id, 'status' => 'completed', 'completed_at' => now(),
        ]);

        $this->actingAs($admin)->getJson('/api/admin/users?search='.$learner->email)
            ->assertOk()
            ->assertJsonPath('data.0.email', $learner->email)
            ->assertJsonPath('data.0.journeysCompleted', 1);

        $this->actingAs($admin)->patchJson("/api/admin/users/{$learner->id}", ['role' => 'admin'])
            ->assertOk()->assertJsonPath('data.role', 'admin');

        $this->actingAs($admin)->deleteJson("/api/admin/users/{$admin->id}")
            ->assertStatus(422)
            ->assertJsonPath('message', 'You cannot delete your own account from the admin panel.');
    }

    public function test_analytics_endpoint_returns_aggregate_data(): void
    {
        $admin = $this->admin();
        $learner = $this->learner();
        $country = $this->country();
        $category = Category::firstOrFail();
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'J5', 'slug' => 'j5-'.uniqid(), 'is_published' => true, 'xp_reward' => 100,
        ]);
        UserJourneyProgress::create([
            'user_id' => $learner->id, 'journey_id' => $journey->id, 'status' => 'completed', 'completed_at' => now(),
        ]);

        $completedLesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'Completed material', 'content' => 'Body',
            'order' => 1, 'is_published' => true,
        ]);
        $startedLesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'Started material', 'content' => 'Body',
            'order' => 2, 'is_published' => true,
        ]);
        UserLessonProgress::create([
            'user_id' => $learner->id, 'lesson_id' => $completedLesson->id,
            'started_at' => now(), 'completed_at' => now(),
        ]);
        UserLessonProgress::create([
            'user_id' => $learner->id, 'lesson_id' => $startedLesson->id,
            'started_at' => now(), 'completed_at' => null,
        ]);

        $this->seed(AchievementSeeder::class);

        $response = $this->actingAs($admin)->getJson('/api/admin/analytics/overview');
        $response->assertOk()
            ->assertJsonPath('data.users.total', 2)
            ->assertJsonPath('data.learning.journeysCompleted', 1)
            ->assertJsonPath('data.learning.lessonsCompleted', 1)
            ->assertJsonPath('data.content.countries', 1)
            ->assertJsonPath('data.content.lessons', 2)
            ->assertJsonStructure([
                'data' => [
                    'users' => ['total', 'newThisWeek', 'activeLearners'],
                    'content' => ['countries', 'journeys', 'publishedJourneys', 'lessons', 'achievements'],
                    'learning' => ['journeysStarted', 'journeysCompleted', 'lessonsCompleted', 'scenariosCompleted', 'quizzesPassed', 'quizPassRate'],
                    'gamification' => ['totalXp', 'achievementsUnlocked'],
                ],
            ]);
    }

    public function test_xp_trend_and_top_journeys_return_shape(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->getJson('/api/admin/analytics/xp-trend?days=7')
            ->assertOk()
            ->assertJsonStructure(['data' => [['date', 'total']]]);

        $this->actingAs($admin)->getJson('/api/admin/analytics/top-journeys')
            ->assertOk()
            ->assertJsonStructure(['data']);
    }
}
