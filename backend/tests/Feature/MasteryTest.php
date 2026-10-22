<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\ScenarioSituation;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Models\UserScenarioChoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class MasteryTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_mastery(): void
    {
        $this->getJson('/api/me/mastery')->assertUnauthorized();
    }

    public function test_empty_catalog_and_no_history_produce_null_scores_with_no_evidence(): void
    {
        $response = $this->actingAs(User::factory()->create())->getJson('/api/me/mastery')->assertOk()
            ->assertJsonCount(4, 'data.dimensions')
            ->assertJsonPath('data.evidence', [
                'materialsCompleted' => 0, 'practiceJourneysCompleted' => 0,
                'missionsCompleted' => 0, 'quizAttemptsCompleted' => 0,
            ]);
        foreach ($response->json('data.dimensions') as $dimension) {
            $this->assertNull($dimension['score']);
            $this->assertSame(0, $dimension['evidenceCount']);
            $this->assertSame(0, $dimension['denominator']);
            $this->assertNotEmpty($dimension['method']);
        }
        $this->assertStringContainsString('not scientific or psychometric', $response->json('data.disclaimer'));
    }

    public function test_no_observations_means_zero_coverage_but_null_mission_and_quiz_performance(): void
    {
        $journey = $this->journey();
        $this->lesson($journey);
        $this->mission($journey);
        $this->quiz($journey);

        $this->actingAs(User::factory()->create())->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.0.score', 0)
            ->assertJsonPath('data.dimensions.0.evidenceCount', 0)
            ->assertJsonPath('data.dimensions.0.denominator', 1)
            ->assertJsonPath('data.dimensions.1.score', 0)
            ->assertJsonPath('data.dimensions.1.evidenceCount', 0)
            ->assertJsonPath('data.dimensions.2.score', null)
            ->assertJsonPath('data.dimensions.3.score', null);
    }

    public function test_foundation_counts_explicit_completion_not_started_rows_and_excludes_optional_materials_from_ratio(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $completed = $this->lesson($journey);
        $started = $this->lesson($journey);
        $this->lesson($journey);
        $optional = $this->lesson($journey, ['is_required' => false]);
        $draft = $this->lesson($journey, ['is_published' => false]);
        foreach ([$completed, $optional, $draft] as $lesson) {
            $this->materialProgress($user, $lesson, true);
        }
        $this->materialProgress($user, $started, false);

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.0.key', 'learningFoundation')
            ->assertJsonPath('data.dimensions.0.score', 33.3)
            ->assertJsonPath('data.dimensions.0.numerator', 1)
            ->assertJsonPath('data.dimensions.0.denominator', 3)
            ->assertJsonPath('data.dimensions.0.evidenceCount', 1)
            ->assertJsonPath('data.evidence.materialsCompleted', 2);
    }

    public function test_practice_denominator_requires_required_journey_and_published_lesson_across_all_cultures(): void
    {
        $user = User::factory()->create();
        $first = $this->journey();
        $this->lesson($first);
        $second = $this->journey();
        $this->lesson($second, ['is_required' => false]);
        $empty = $this->journey();
        $draftLessonsOnly = $this->journey();
        $this->lesson($draftLessonsOnly, ['is_published' => false]);
        $optional = $this->journey(['is_required' => false]);
        $this->lesson($optional);
        foreach ([$first, $empty, $draftLessonsOnly, $optional] as $journey) {
            UserJourneyProgress::create([
                'user_id' => $user->id, 'journey_id' => $journey->id,
                'practice_completed_at' => now(), 'status' => 'in_progress',
                'language_score' => 99, 'culture_score' => 99, 'communication_score' => 99,
            ]);
        }

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.1.score', 50)
            ->assertJsonPath('data.dimensions.1.numerator', 1)
            ->assertJsonPath('data.dimensions.1.denominator', 2)
            ->assertJsonPath('data.dimensions.1.evidenceCount', 1)
            ->assertJsonPath('data.evidence.practiceJourneysCompleted', 1);
    }

    public function test_mission_application_averages_actual_selected_feedback_not_aggregate_impact_scores(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $this->missionAttempt($user, $this->mission($journey), ['great', 'good'], ['communication_score' => 0]);
        $this->missionAttempt($user, $this->mission($journey), ['could_be_better'], [
            'communication_score' => 9999, 'respect_score' => 9999, 'adaptability_score' => 9999,
        ]);

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.2.score', 65)
            ->assertJsonPath('data.dimensions.2.numerator', 195)
            ->assertJsonPath('data.dimensions.2.denominator', 3)
            ->assertJsonPath('data.dimensions.2.evidenceCount', 3)
            ->assertJsonPath('data.evidence.missionsCompleted', 2)
            ->assertDontSee('Private feedback', false)
            ->assertDontSee('choiceId', false);
    }

    public function test_latest_recovery_replaces_old_scores_and_later_incomplete_attempts_are_ignored(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $mission = $this->mission($journey);
        $quiz = $this->quiz($journey);
        $this->missionAttempt($user, $mission, ['could_be_better'], ['completed_at' => now()->subDays(2)]);
        $this->quizAttempt($user, $quiz, 1, 4, ['completed_at' => now()->subDays(2)]);
        $this->missionAttempt($user, $mission, ['great'], ['completed_at' => now()->subDay()]);
        $this->quizAttempt($user, $quiz, 4, 4, ['completed_at' => now()->subDay()]);
        $this->missionAttempt($user, $mission, ['could_be_better'], ['completed_at' => null, 'is_completed' => false]);
        $this->quizAttempt($user, $quiz, 0, 4, ['completed_at' => null]);

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.2.score', 100)
            ->assertJsonPath('data.dimensions.2.evidenceCount', 1)
            ->assertJsonPath('data.dimensions.3.score', 100)
            ->assertJsonPath('data.dimensions.3.evidenceCount', 1)
            ->assertJsonPath('data.evidence.missionsCompleted', 1)
            ->assertJsonPath('data.evidence.quizAttemptsCompleted', 2);
    }

    public function test_latest_is_ordered_by_completion_time_then_id_not_best_score_or_id_alone(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $mission = $this->mission($journey);
        $quiz = $this->quiz($journey);
        $at = now()->startOfSecond();
        $this->missionAttempt($user, $mission, ['great'], ['completed_at' => $at]);
        $this->quizAttempt($user, $quiz, 4, 4, ['completed_at' => $at]);
        $this->missionAttempt($user, $mission, ['good'], ['completed_at' => $at]);
        $this->quizAttempt($user, $quiz, 2, 4, ['completed_at' => $at]);
        $this->missionAttempt($user, $mission, ['could_be_better'], ['completed_at' => $at->copy()->subDay()]);
        $this->quizAttempt($user, $quiz, 0, 4, ['completed_at' => $at->copy()->subDay()]);

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.2.score', 65)
            ->assertJsonPath('data.dimensions.3.score', 50);
    }

    public function test_final_challenge_weights_quizzes_equally_not_by_question_count(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $this->quizAttempt($user, $this->quiz($journey), 1, 2);
        $this->quizAttempt($user, $this->quiz($journey), 9, 10);

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.3.score', 70)
            ->assertJsonPath('data.dimensions.3.numerator', 140)
            ->assertJsonPath('data.dimensions.3.denominator', 2)
            ->assertJsonPath('data.dimensions.3.evidenceCount', 2);
    }

    public function test_invalid_latest_quizzes_and_empty_or_invalid_mission_logs_do_not_fall_back_to_old_evidence(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        foreach ([[0, 0], [5, 4]] as [$score, $total]) {
            $quiz = $this->quiz($journey);
            $this->quizAttempt($user, $quiz, 4, 4, ['completed_at' => now()->subDay()]);
            $this->quizAttempt($user, $quiz, $score, $total);
        }
        $mission = $this->mission($journey);
        $this->missionAttempt($user, $mission, ['great'], ['completed_at' => now()->subDay()]);
        $this->missionAttempt($user, $mission, []);
        $unknown = $this->missionAttempt($user, $this->mission($journey), ['unknown']);
        $mismatched = $this->missionAttempt($user, $this->mission($journey), ['great']);
        $foreignSituation = $unknown->choices()->first()->situation_id;
        $mismatched->choices()->update(['situation_id' => $foreignSituation]);

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.2.score', null)
            ->assertJsonPath('data.dimensions.2.evidenceCount', 0)
            ->assertJsonPath('data.dimensions.3.score', null)
            ->assertJsonPath('data.dimensions.3.evidenceCount', 0)
            ->assertJsonPath('data.evidence.missionsCompleted', 3)
            ->assertJsonPath('data.evidence.quizAttemptsCompleted', 4);
    }

    public function test_unfinished_only_has_no_performance_evidence_and_valid_zero_quiz_is_not_unknown(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $this->missionAttempt($user, $this->mission($journey), ['great'], ['completed_at' => null, 'is_completed' => true]);
        $this->missionAttempt($user, $this->mission($journey), ['great'], ['is_completed' => false]);
        $quiz = $this->quiz($journey);
        $this->quizAttempt($user, $quiz, 4, 4, ['completed_at' => null]);

        $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.2.score', null)
            ->assertJsonPath('data.dimensions.3.score', null)
            ->assertJsonPath('data.evidence.missionsCompleted', 0)
            ->assertJsonPath('data.evidence.quizAttemptsCompleted', 0);

        $this->quizAttempt($user, $quiz, 0, 4);
        $this->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.3.score', 0)
            ->assertJsonPath('data.dimensions.3.evidenceCount', 1)
            ->assertJsonPath('data.dimensions.3.denominator', 1);
    }

    public function test_other_users_cannot_contribute_or_replace_the_owners_evidence(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $journey = $this->journey();
        $lesson = $this->lesson($journey);
        $quiz = $this->quiz($journey);
        $mission = $this->mission($journey);
        $this->quizAttempt($user, $quiz, 1, 2, ['completed_at' => now()->subDay()]);
        $this->missionAttempt($user, $mission, ['good'], ['completed_at' => now()->subDay()]);
        $this->quizAttempt($other, $quiz, 2, 2);
        $this->missionAttempt($other, $mission, ['great']);
        $this->materialProgress($other, $lesson, true);
        UserJourneyProgress::create([
            'user_id' => $other->id, 'journey_id' => $journey->id, 'practice_completed_at' => now(),
        ]);

        $this->actingAs($user)->getJson('/api/me/mastery?user_id='.$other->id)->assertOk()
            ->assertJsonPath('data.dimensions.0.score', 0)
            ->assertJsonPath('data.dimensions.1.score', 0)
            ->assertJsonPath('data.dimensions.2.score', 65)
            ->assertJsonPath('data.dimensions.3.score', 50)
            ->assertJsonPath('data.evidence.quizAttemptsCompleted', 1);
    }

    public function test_draft_sources_journeys_and_countries_are_excluded_from_all_dimensions_and_evidence(): void
    {
        $user = User::factory()->create();
        $draftJourney = $this->journey(['is_published' => false]);
        $draftCountryJourney = $this->journey();
        $draftCountryJourney->country->update(['is_published' => false]);
        foreach ([$draftJourney, $draftCountryJourney] as $journey) {
            $this->materialProgress($user, $this->lesson($journey), true);
            UserJourneyProgress::create([
                'user_id' => $user->id, 'journey_id' => $journey->id, 'practice_completed_at' => now(),
            ]);
            $this->quizAttempt($user, $this->quiz($journey), 2, 2);
            $this->missionAttempt($user, $this->mission($journey), ['great']);
        }
        $published = $this->journey();
        $this->materialProgress($user, $this->lesson($published, ['is_published' => false]), true);
        $this->quizAttempt($user, $this->quiz($published, ['is_published' => false]), 2, 2);
        $this->missionAttempt($user, $this->mission($published, ['is_published' => false]), ['great']);

        $response = $this->actingAs($user)->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.evidence', [
                'materialsCompleted' => 0, 'practiceJourneysCompleted' => 0,
                'missionsCompleted' => 0, 'quizAttemptsCompleted' => 0,
            ]);
        foreach ($response->json('data.dimensions') as $dimension) {
            $this->assertNull($dimension['score']);
        }
    }

    public function test_queries_are_batched_and_response_is_deterministic(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $this->lesson($journey);
        for ($i = 0; $i < 12; $i++) {
            $this->missionAttempt($user, $this->mission($journey), ['great', 'good']);
            $this->quizAttempt($user, $this->quiz($journey), 1, 3);
        }
        $this->actingAs($user);
        DB::enableQueryLog();
        $response = $this->getJson('/api/me/mastery')->assertOk()
            ->assertJsonPath('data.dimensions.2.evidenceCount', 24)
            ->assertJsonPath('data.dimensions.3.score', 33.3);
        $count = count(DB::getQueryLog());
        DB::disableQueryLog();
        $this->assertLessThan(20, $count, 'Do not query stages or histories per mission or quiz.');
        $this->getJson('/api/me/mastery')->assertOk()->assertExactJson($response->json());
    }

    private function journey(array $attributes = []): Journey
    {
        $country = Country::create([
            'name' => 'Japan', 'slug' => 'japan-'.uniqid(), 'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro', 'sort_order' => 1, 'is_published' => true,
        ]);
        $category = Category::create(['name' => 'Greetings', 'slug' => 'greetings-'.uniqid(), 'description' => 'Greetings']);

        return Journey::create(array_merge([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Meeting new people', 'slug' => 'meeting-'.uniqid(),
            'description' => 'Description', 'difficulty' => 'beginner', 'is_required' => true,
            'sort_order' => 1, 'is_published' => true, 'xp_reward' => 100,
        ], $attributes));
    }

    private function lesson(Journey $journey, array $attributes = []): Lesson
    {
        return Lesson::create(array_merge([
            'journey_id' => $journey->id, 'title' => 'Greeting in context', 'order' => 1,
            'content' => 'Material', 'is_published' => true, 'is_required' => true,
        ], $attributes));
    }

    private function materialProgress(User $user, Lesson $lesson, bool $completed): void
    {
        UserLessonProgress::create([
            'user_id' => $user->id, 'lesson_id' => $lesson->id,
            'started_at' => now(), 'completed_at' => $completed ? now() : null,
        ]);
    }

    private function quiz(Journey $journey, array $attributes = []): Quiz
    {
        return Quiz::create(array_merge([
            'journey_id' => $journey->id, 'title' => 'Quiz', 'is_published' => true,
            'pass_threshold' => 70, 'xp_reward' => 50,
        ], $attributes));
    }

    private function quizAttempt(User $user, Quiz $quiz, int $score, int $total, array $attributes = []): QuizAttempt
    {
        return QuizAttempt::create(array_merge([
            'user_id' => $user->id, 'quiz_id' => $quiz->id,
            'completed_at' => now(), 'score' => $score, 'total' => $total, 'is_passed' => false,
        ], $attributes));
    }

    private function mission(Journey $journey, array $attributes = []): Scenario
    {
        return Scenario::create(array_merge([
            'journey_id' => $journey->id, 'title' => 'Mission', 'description' => 'Description', 'is_published' => true,
        ], $attributes));
    }

    private function missionAttempt(User $user, Scenario $mission, array $categories, array $attributes = []): UserScenarioAttempt
    {
        $attempt = UserScenarioAttempt::create(array_merge([
            'user_id' => $user->id, 'scenario_id' => $mission->id,
            'is_completed' => true, 'completed_at' => now(),
        ], $attributes));
        foreach ($categories as $order => $category) {
            $situation = ScenarioSituation::create([
                'scenario_id' => $mission->id, 'order' => $order, 'story_text' => 'Story',
                'character_name' => 'Guide', 'is_entry' => $order === 0,
            ]);
            $choice = ScenarioChoice::create([
                'situation_id' => $situation->id, 'choice_text' => 'Choice',
                'feedback_title' => 'Private feedback', 'feedback_body' => 'Private feedback',
                'feedback_category' => $category,
            ]);
            UserScenarioChoice::create([
                'attempt_id' => $attempt->id, 'situation_id' => $situation->id,
                'choice_id' => $choice->id, 'selected_at' => now(),
            ]);
        }

        return $attempt;
    }
}
