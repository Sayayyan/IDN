<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\ScenarioSituation;
use App\Models\User;
use App\Models\UserLessonProgress;
use App\Models\UserScenarioAttempt;
use App\Models\UserScenarioChoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ReviewCenterTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_review(): void
    {
        $this->getJson('/api/me/review')->assertUnauthorized();
    }

    public function test_incorrect_answers_generate_a_materials_link_without_answer_keys(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $quiz = $this->quiz($journey);
        $this->quizAttempt($user, $quiz, [false, false, true]);

        $response = $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertExactJson(['data' => ['items' => [[
                'key' => 'quiz:'.$quiz->id,
                'title' => 'Greeting quiz',
                'reason' => 'quiz_mistakes',
                'weakCount' => 2,
                'url' => '/journeys/'.$journey->slug.'/materials',
                'journeyTitle' => $journey->title,
                'countryName' => 'Japan',
            ]], 'total' => 1]]);

        $response->assertDontSee('Secret answer', false)->assertDontSee('isCorrect', false)
            ->assertDontSee('correctOptionId', false)->assertDontSee('questionId', false);
        $this->getJson('/api/journeys/'.$journey->slug.'/materials')->assertOk();
    }

    public function test_latest_completed_quiz_recovers_even_if_older_weak_attempt_has_a_higher_id(): void
    {
        $user = User::factory()->create();
        $quiz = $this->quiz($this->journey());
        $this->quizAttempt($user, $quiz, [true], ['completed_at' => now()]);
        $this->quizAttempt($user, $quiz, [false], ['completed_at' => now()->subDay()]);

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertExactJson(['data' => ['items' => [], 'total' => 0]]);
    }

    public function test_tied_completed_quiz_timestamps_use_higher_id_and_passing_with_mistakes_still_reviews(): void
    {
        $user = User::factory()->create();
        $quiz = $this->quiz($this->journey());
        $completedAt = now()->startOfSecond();
        $this->quizAttempt($user, $quiz, [true], ['completed_at' => $completedAt]);
        $this->quizAttempt($user, $quiz, [true, false], ['completed_at' => $completedAt, 'is_passed' => true]);

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertJsonPath('data.items.0.weakCount', 1)->assertJsonPath('data.total', 1);
    }

    public function test_later_incomplete_attempts_do_not_erase_completed_quiz_or_mission_signals(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $quiz = $this->quiz($journey);
        $scenario = $this->mission($journey);
        $this->quizAttempt($user, $quiz, [false], ['completed_at' => now()->subDay()]);
        $this->missionAttempt($user, $scenario, ['could_be_better'], null, ['completed_at' => now()->subDay()]);
        $this->quizAttempt($user, $quiz, [true], ['completed_at' => null]);
        $this->missionAttempt($user, $scenario, ['great'], null, ['completed_at' => null, 'is_completed' => false]);

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertJsonPath('data.total', 2)
            ->assertJsonFragment(['key' => 'quiz:'.$quiz->id, 'reason' => 'quiz_mistakes'])
            ->assertJsonFragment(['key' => 'mission:'.$scenario->id.':materials', 'reason' => 'mission_feedback']);
    }

    public function test_latest_completed_good_or_great_mission_suppresses_stale_weakness_across_branches(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        foreach (['good', 'great'] as $category) {
            $scenario = $this->mission($journey);
            $this->missionAttempt($user, $scenario, ['could_be_better'], null, ['completed_at' => now()->subDay()]);
            $this->missionAttempt($user, $scenario, [$category]);
        }

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertExactJson(['data' => ['items' => [], 'total' => 0]]);
    }

    public function test_mission_tied_timestamps_use_higher_id_before_weakness_filtering(): void
    {
        $user = User::factory()->create();
        $scenario = $this->mission($this->journey());
        $completedAt = now()->startOfSecond();
        $this->missionAttempt($user, $scenario, ['could_be_better'], null, ['completed_at' => $completedAt]);
        $this->missionAttempt($user, $scenario, ['great'], null, ['completed_at' => $completedAt]);

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()->assertJsonPath('data.total', 0);
    }

    public function test_mission_uses_related_material_title_and_url_and_groups_matching_choices(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $lesson = $this->lesson($journey);
        $scenario = $this->mission($journey);
        $this->missionAttempt($user, $scenario, ['could_be_better', 'could_be_better'], $lesson);

        $response = $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.items.0.title', $lesson->title)
            ->assertJsonPath('data.items.0.weakCount', 2)
            ->assertJsonPath('data.items.0.url', '/journeys/'.$journey->slug.'/materials/'.$lesson->slug)
            ->assertJsonMissingPath('data.items.0.sourceUrl')
            ->assertDontSee('Private feedback', false);

        $this->getJson('/api'.$response->json('data.items.0.url'))->assertOk();
    }

    public function test_mission_without_valid_same_journey_published_material_falls_back_to_materials_index(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $draft = $this->lesson($journey, ['is_published' => false]);
        $foreign = $this->lesson($this->journey());
        foreach ([null, $draft, $foreign] as $lesson) {
            $scenario = $this->mission($journey);
            $this->missionAttempt($user, $scenario, ['could_be_better'], $lesson);
        }

        $response = $this->actingAs($user)->getJson('/api/me/review')->assertOk()->assertJsonPath('data.total', 3);
        foreach ($response->json('data.items') as $item) {
            $this->assertSame('Culture mission', $item['title']);
            $this->assertSame('/journeys/'.$journey->slug.'/materials', $item['url']);
        }
    }

    public function test_draft_quizzes_missions_journeys_and_countries_are_hidden(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $this->quizAttempt($user, $this->quiz($journey, ['is_published' => false]), [false]);
        $this->missionAttempt($user, $this->mission($journey, ['is_published' => false]), ['could_be_better']);

        $draftJourney = $this->journey(['is_published' => false]);
        $draftCountryJourney = $this->journey();
        $draftCountryJourney->country->update(['is_published' => false]);
        foreach ([$draftJourney, $draftCountryJourney] as $hiddenJourney) {
            $this->quizAttempt($user, $this->quiz($hiddenJourney), [false]);
            $this->missionAttempt($user, $this->mission($hiddenJourney), ['could_be_better']);
            $this->started($user, $this->lesson($hiddenJourney));
        }
        $this->started($user, $this->lesson($journey, ['is_published' => false]));

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertExactJson(['data' => ['items' => [], 'total' => 0]]);
    }

    public function test_other_users_attempts_and_started_materials_are_not_exposed_or_used_for_recovery(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();
        $journey = $this->journey();
        $quiz = $this->quiz($journey);
        $this->quizAttempt($user, $quiz, [false], ['completed_at' => now()->subDay()]);
        $this->quizAttempt($other, $quiz, [true]);
        $scenario = $this->mission($journey);
        $this->missionAttempt($user, $scenario, ['could_be_better'], null, ['completed_at' => now()->subDay()]);
        $this->missionAttempt($other, $scenario, ['great']);
        $this->quizAttempt($other, $this->quiz($journey), [false]);
        $this->missionAttempt($other, $this->mission($journey), ['could_be_better']);
        $this->started($other, $this->lesson($journey));

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertJsonPath('data.total', 2)
            ->assertJsonFragment(['key' => 'quiz:'.$quiz->id])
            ->assertJsonFragment(['key' => 'mission:'.$scenario->id.':materials']);
    }

    public function test_started_unfinished_material_is_only_a_fallback_and_disappears_after_explicit_completion(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $lesson = $this->lesson($journey);
        $untouched = $this->lesson($journey, ['title' => 'Untouched material']);
        UserLessonProgress::create(['user_id' => $user->id, 'lesson_id' => $untouched->id]);
        $this->started($user, $lesson);
        $this->actingAs($user)->getJson('/api/me/review')->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.items.0.reason', 'unfinished_material')
            ->assertJsonPath('data.items.0.weakCount', 0);

        $attempt = $this->quizAttempt($user, $this->quiz($journey), [false]);
        $this->getJson('/api/me/review')->assertOk()
            ->assertJsonPath('data.total', 1)->assertJsonPath('data.items.0.reason', 'quiz_mistakes');
        $this->quizAttempt($user, $attempt->quiz, [true]);

        $this->postJson('/api/materials/'.$lesson->id.'/complete')->assertOk();
        $this->getJson('/api/me/review')->assertOk()->assertExactJson(['data' => ['items' => [], 'total' => 0]]);
    }

    public function test_only_incomplete_attempts_unanswered_questions_or_empty_logs_do_not_generate_weakness(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        $this->quizAttempt($user, $this->quiz($journey), [false], ['completed_at' => null]);
        $unanswered = $this->quizAttempt($user, $this->quiz($journey), [false]);
        $unanswered->answers()->update(['option_id' => null]);
        $this->missionAttempt($user, $this->mission($journey), ['could_be_better'], null, ['is_completed' => false]);
        $scenario = $this->mission($journey);
        $this->missionAttempt($user, $scenario, ['could_be_better'], null, ['completed_at' => now()->subDay()]);
        $this->missionAttempt($user, $scenario, []);

        $this->actingAs($user)->getJson('/api/me/review')->assertOk()->assertJsonPath('data.total', 0);
    }

    public function test_review_is_limited_stably_ordered_and_does_not_load_entire_attempt_history(): void
    {
        $user = User::factory()->create();
        $journey = $this->journey();
        for ($i = 0; $i < 13; $i++) {
            $quiz = $this->quiz($journey);
            $this->quizAttempt($user, $quiz, [true], ['completed_at' => now()->subDay()]);
            $this->quizAttempt($user, $quiz, [false], ['completed_at' => now()->subMinutes($i)]);
            $this->missionAttempt($user, $this->mission($journey), ['could_be_better'], $this->lesson($journey));
        }
        $this->actingAs($user);
        DB::enableQueryLog();
        $first = $this->getJson('/api/me/review')->assertOk()
            ->assertJsonCount(12, 'data.items')->assertJsonPath('data.total', 26);
        $queryCount = count(DB::getQueryLog());
        DB::disableQueryLog();
        $this->assertLessThan(20, $queryCount, 'Queries must be batched, not per quiz.');
        $this->getJson('/api/me/review')->assertOk()->assertExactJson($first->json());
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
            'description' => 'Description', 'difficulty' => 'beginner',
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

    private function quiz(Journey $journey, array $attributes = []): Quiz
    {
        return Quiz::create(array_merge([
            'journey_id' => $journey->id, 'title' => 'Greeting quiz',
            'is_published' => true, 'pass_threshold' => 70, 'xp_reward' => 50,
        ], $attributes));
    }

    private function quizAttempt(User $user, Quiz $quiz, array $correctness, array $attributes = []): QuizAttempt
    {
        $attempt = QuizAttempt::create(array_merge([
            'user_id' => $user->id, 'quiz_id' => $quiz->id,
            'completed_at' => now(), 'score' => count(array_filter($correctness)),
            'total' => count($correctness), 'is_passed' => ! in_array(false, $correctness, true),
        ], $attributes));
        foreach ($correctness as $order => $correct) {
            $question = QuizQuestion::create([
                'quiz_id' => $quiz->id, 'question_text' => 'Question', 'type' => 'multiple_choice', 'order' => $order,
            ]);
            $option = QuizOption::create([
                'question_id' => $question->id, 'option_text' => 'Secret answer',
                'is_correct' => $correct, 'sort_order' => 1,
            ]);
            QuizAnswer::create([
                'attempt_id' => $attempt->id, 'question_id' => $question->id,
                'option_id' => $option->id, 'is_correct' => $correct,
            ]);
        }

        return $attempt;
    }

    private function mission(Journey $journey, array $attributes = []): Scenario
    {
        return Scenario::create(array_merge([
            'journey_id' => $journey->id, 'title' => 'Culture mission',
            'description' => 'Description', 'is_published' => true,
        ], $attributes));
    }

    private function missionAttempt(User $user, Scenario $scenario, array $categories, ?Lesson $lesson = null, array $attributes = []): UserScenarioAttempt
    {
        $attempt = UserScenarioAttempt::create(array_merge([
            'user_id' => $user->id, 'scenario_id' => $scenario->id,
            'is_completed' => true, 'completed_at' => now(),
        ], $attributes));
        foreach ($categories as $order => $category) {
            $situation = ScenarioSituation::create([
                'scenario_id' => $scenario->id, 'order' => $order,
                'story_text' => 'Story', 'character_name' => 'Guide', 'is_entry' => $order === 0,
            ]);
            $choice = ScenarioChoice::create([
                'situation_id' => $situation->id, 'choice_text' => 'Choice',
                'feedback_title' => 'Private feedback', 'feedback_body' => 'Private feedback',
                'feedback_category' => $category, 'related_lesson_id' => $lesson?->id,
            ]);
            UserScenarioChoice::create([
                'attempt_id' => $attempt->id, 'situation_id' => $situation->id,
                'choice_id' => $choice->id, 'selected_at' => now(),
            ]);
        }

        return $attempt;
    }

    private function started(User $user, Lesson $lesson): void
    {
        UserLessonProgress::create(['user_id' => $user->id, 'lesson_id' => $lesson->id, 'started_at' => now()]);
    }
}
