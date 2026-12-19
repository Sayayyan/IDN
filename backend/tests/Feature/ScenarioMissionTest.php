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
use App\Models\XpTransaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class ScenarioMissionTest extends TestCase
{
    use RefreshDatabase;

    private function mission(): array
    {
        $user = User::factory()->create(['role' => 'user']);
        $country = Country::create(['name' => 'Japan', 'slug' => 'japan', 'flag_emoji' => 'JP', 'is_published' => true]);
        $category = Category::create(['name' => 'Meeting', 'slug' => 'meeting']);
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Meeting', 'slug' => 'meeting-japan', 'is_published' => true, 'xp_reward' => 100,
        ]);
        $lesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'Greetings', 'order' => 1,
            'is_required' => true, 'is_published' => true,
        ]);
        UserLessonProgress::create(['user_id' => $user->id, 'lesson_id' => $lesson->id, 'completed_at' => now()]);
        UserJourneyProgress::create([
            'user_id' => $user->id, 'journey_id' => $journey->id,
            'status' => 'in_progress', 'practice_completed_at' => now(),
        ]);
        $scenario = Scenario::create([
            'journey_id' => $journey->id, 'title' => 'Culture Mission', 'is_published' => true,
            'cover_image' => '/cover.jpg', 'estimated_duration_minutes' => 5,
        ]);
        $entry = ScenarioSituation::create([
            'scenario_id' => $scenario->id, 'order' => 2, 'story_text' => 'First situation',
            'character_name' => 'Haruto', 'is_entry' => true,
        ]);
        $end = ScenarioSituation::create([
            'scenario_id' => $scenario->id, 'order' => 1, 'story_text' => 'Last situation', 'character_name' => 'Haruto',
        ]);
        $first = $this->choice($entry, [
            'next_situation_id' => $end->id, 'related_lesson_id' => $lesson->id,
            'communication_impact' => -5, 'respect_impact' => 4, 'adaptability_impact' => 2,
        ]);
        $last = $this->choice($end, ['communication_impact' => 3, 'cultural_knowledge_impact' => 6]);
        $alternative = $this->choice($entry, ['choice_text' => 'Unselected option', 'feedback_body' => 'Unselected secret']);

        return compact('user', 'journey', 'lesson', 'scenario', 'entry', 'end', 'first', 'last', 'alternative');
    }

    private function choice(ScenarioSituation $situation, array $attributes = []): ScenarioChoice
    {
        return ScenarioChoice::create(array_merge([
            'situation_id' => $situation->id, 'choice_text' => 'Greet thoughtfully',
            'feedback_title' => 'Good approach', 'feedback_body' => 'This response fits this setting.',
            'feedback_category' => 'good',
        ], $attributes));
    }

    private function start(array $mission): int
    {
        return $this->actingAs($mission['user'])
            ->postJson('/api/scenarios/'.$mission['scenario']->id.'/attempts')
            ->assertCreated()->json('data.attemptId');
    }

    private function choose(int $attempt, ScenarioChoice $choice, ?string $key = null): TestResponse
    {
        return $this->postJson("/api/scenarios/attempts/{$attempt}/choices", [
            'choice_id' => $choice->id, 'request_key' => $key,
        ]);
    }

    public function test_history_lists_only_own_recent_attempts_with_saved_decisions(): void
    {
        $mission = $this->mission();
        $empty = $this->start($mission);
        $saved = [];
        for ($index = 0; $index < 6; $index++) {
            $attempt = $this->start($mission);
            $this->choose($attempt, $mission['first'])->assertOk();
            $saved[] = $attempt;
        }
        $this->getJson('/api/me/mission-attempts?scenario_id='.$mission['scenario']->id)
            ->assertOk()->assertJsonCount(5, 'data')
            ->assertJsonPath('data.0.attemptId', $saved[5])
            ->assertJsonPath('data.0.decisionCount', 1)
            ->assertJsonMissing(['attemptId' => $empty]);
        $this->actingAs(User::factory()->create())
            ->getJson('/api/me/mission-attempts?scenario_id='.$mission['scenario']->id)
            ->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_demo_flag_cannot_reveal_answers_for_a_non_demo_mission(): void
    {
        $mission = $this->mission();
        $other = Scenario::create(['journey_id' => $mission['journey']->id, 'title' => 'Not a demo', 'is_published' => true]);
        $situation = ScenarioSituation::create(['scenario_id' => $other->id, 'story_text' => 'Context', 'is_entry' => true, 'order' => 1]);
        $this->choice($situation);

        $this->getJson("/api/scenarios/{$other->id}?demo=1")->assertOk()
            ->assertJsonMissingPath('data.situations.0.choices.0.feedbackBody')
            ->assertJsonMissingPath('data.situations.0.choices.0.feedbackCategory');
    }

    public function test_premature_completion_is_rejected_without_rewards_or_state_changes(): void
    {
        $mission = $this->mission();
        $attempt = $this->start($mission);

        $this->postJson("/api/scenarios/attempts/{$attempt}/complete")->assertUnprocessable();

        $this->assertDatabaseHas('user_scenario_attempts', ['id' => $attempt, 'is_completed' => false, 'completed_at' => null]);
        $this->assertDatabaseCount('user_scenario_choices', 0);
        $this->assertDatabaseCount('xp_transactions', 0);
    }

    public function test_traversal_returns_authoritative_scores_and_an_exact_ordered_selected_only_map(): void
    {
        $this->freezeTime();
        $mission = $this->mission();
        $attempt = $this->start($mission);
        $scores = ['communication' => 0, 'respect' => 4, 'adaptability' => 2, 'culturalKnowledge' => 0];
        $material = ['title' => 'Greetings', 'url' => '/journeys/meeting-japan/materials/greetings'];

        $first = $this->choose($attempt, $mission['first'])->assertOk()
            ->assertJsonPath('data.scores', $scores)
            ->assertJsonPath('data.choice.relatedMaterial', $material)
            ->assertJsonPath('data.nextSituation.id', $mission['end']->id)
            ->assertJsonMissingPath('data.nextSituation.choices.0.feedbackBody');

        $decision = UserScenarioAttempt::findOrFail($attempt)->choices()->firstOrFail();
        $this->getJson("/api/scenarios/attempts/{$attempt}?demo=1")->assertOk()->assertExactJson(['data' => [
            'attemptId' => $attempt, 'scenarioId' => $mission['scenario']->id,
            'scenarioTitle' => 'Culture Mission', 'journeySlug' => 'meeting-japan',
            'isCompleted' => false, 'completedAt' => null, 'scores' => $scores,
            'decisions' => [[
                'id' => $decision->id, 'situationId' => $mission['entry']->id,
                'storyText' => 'First situation', 'characterName' => 'Haruto',
                'choice' => [
                    'id' => $mission['first']->id, 'choiceText' => 'Greet thoughtfully',
                    'feedbackTitle' => 'Good approach', 'feedbackBody' => 'This response fits this setting.', 'feedbackCategory' => 'good',
                ], 'relatedMaterial' => $material,
            ]], 'nextSituation' => $first->json('data.nextSituation'),
        ]]);

        $this->choose($attempt, $mission['last'])->assertOk()
            ->assertJsonPath('data.scores', ['communication' => 3, 'respect' => 4, 'adaptability' => 2, 'culturalKnowledge' => 6])
            ->assertJsonPath('data.xpAwarded', 80)->assertJsonPath('data.xpTotal', 80)
            ->assertJsonPath('data.isCompleted', true)->assertJsonPath('data.nextSituation', null);

        $map = $this->getJson("/api/scenarios/attempts/{$attempt}")->assertOk()
            ->assertJsonPath('data.nextSituation', null)->assertJsonCount(2, 'data.decisions')
            ->assertJsonPath('data.decisions.0.situationId', $mission['entry']->id)
            ->assertJsonPath('data.decisions.1.situationId', $mission['end']->id)
            ->assertJsonMissing(['feedbackBody' => 'Unselected secret']);
        $this->assertSame(UserScenarioAttempt::findOrFail($attempt)->scores(), $map->json('data.scores'));
        $this->assertDatabaseCount('user_scenario_choices', 2);
    }

    public function test_feedback_and_material_are_hidden_before_selection_even_on_next_situations(): void
    {
        $mission = $this->mission();
        $this->getJson('/api/scenarios/'.$mission['scenario']->id)->assertOk()
            ->assertJsonPath('data.estimatedDurationMinutes', 5)
            ->assertJsonMissingPath('data.situations.0.choices.0.feedbackBody')
            ->assertJsonMissingPath('data.situations.1.choices.0.relatedMaterial');
        $attempt = $this->start($mission);

        $this->choose($attempt, $mission['first'])->assertOk()
            ->assertJsonPath('data.choice.feedbackBody', 'This response fits this setting.')
            ->assertJsonMissingPath('data.nextSituation.choices.0.feedbackTitle')
            ->assertJsonMissingPath('data.nextSituation.choices.0.communicationImpact');
    }

    public function test_wrong_branch_and_cross_scenario_next_nodes_are_rejected_atomically(): void
    {
        $mission = $this->mission();
        $attempt = $this->start($mission);
        $this->choose($attempt, $mission['last'])->assertUnprocessable();
        $other = Scenario::create(['journey_id' => $mission['journey']->id, 'title' => 'Other']);
        $foreign = ScenarioSituation::create(['scenario_id' => $other->id, 'story_text' => 'Foreign']);
        $mission['first']->update(['next_situation_id' => $foreign->id]);

        $this->choose($attempt, $mission['first'])->assertUnprocessable();

        $this->assertDatabaseCount('user_scenario_choices', 0);
        $this->assertDatabaseHas('user_scenario_attempts', ['id' => $attempt, 'communication_score' => 0, 'respect_score' => 0]);
        $this->assertDatabaseCount('xp_transactions', 0);
    }

    public function test_attempt_map_and_mutations_require_the_owner_before_state_validation(): void
    {
        $mission = $this->mission();
        $attempt = $this->start($mission);
        $this->choose($attempt, $mission['alternative'])->assertOk();
        $this->actingAs(User::factory()->create());

        $this->getJson("/api/scenarios/attempts/{$attempt}")->assertForbidden();
        $this->postJson("/api/scenarios/attempts/{$attempt}/choices", [])->assertForbidden();
        $this->postJson("/api/scenarios/attempts/{$attempt}/complete")->assertForbidden();
        $this->assertDatabaseCount('user_scenario_choices', 1);
    }

    public function test_guests_cannot_read_attempt_history(): void
    {
        $mission = $this->mission();
        $attempt = UserScenarioAttempt::create(['user_id' => $mission['user']->id, 'scenario_id' => $mission['scenario']->id]);

        $this->getJson('/api/scenarios/attempts/'.$attempt->id)->assertUnauthorized();
    }

    public function test_retry_keys_replay_the_selected_decision_without_repeating_history_scores_or_rewards(): void
    {
        $mission = $this->mission();
        $attempt = $this->start($mission);
        $firstKey = (string) Str::uuid();
        $lastKey = (string) Str::uuid();
        $this->choose($attempt, $mission['first'], $firstKey)->assertOk();
        $this->choose($attempt, $mission['first'], $firstKey)->assertOk()
            ->assertJsonPath('data.replayed', true)->assertJsonPath('data.isCompleted', false)
            ->assertJsonPath('data.scores.respect', 4)->assertJsonPath('data.xpAwarded', 0);
        $completed = $this->choose($attempt, $mission['last'], $lastKey)->assertOk()->assertJsonPath('data.xpAwarded', 80);

        $this->choose($attempt, $mission['first'], $firstKey)->assertOk()
            ->assertJsonPath('data.choice.id', $mission['first']->id)
            ->assertJsonPath('data.nextSituation.id', $mission['end']->id)
            ->assertJsonPath('data.replayed', true)->assertJsonPath('data.xpAwarded', 0);
        $this->choose($attempt, $mission['last'], $lastKey)->assertOk()
            ->assertJsonPath('data.xpAwarded', 0)->assertJsonPath('data.xpTotal', 80)
            ->assertJsonPath('data.scores', $completed->json('data.scores'));
        $this->choose($attempt, $mission['alternative'], $firstKey)->assertUnprocessable()->assertJsonValidationErrors('request_key');
        $this->postJson("/api/scenarios/attempts/{$attempt}/complete")->assertOk()
            ->assertJsonPath('data.xpAwarded', 0)->assertJsonPath('data.xpTotal', 80)
            ->assertJsonPath('data.completedAt', $completed->json('data.completedAt'));
        $this->choose($attempt, $mission['last'])->assertUnprocessable();

        $this->assertDatabaseCount('user_scenario_choices', 2);
        $this->assertDatabaseCount('xp_transactions', 1);
        $this->assertSame(80, $mission['user']->fresh()->xp_total);
    }

    public function test_retake_does_not_award_scenario_xp_again_and_invalid_keys_are_rejected(): void
    {
        $mission = $this->mission();
        $attempt = $this->start($mission);
        $this->choose($attempt, $mission['alternative'], 'not-a-uuid')->assertUnprocessable()->assertJsonValidationErrors('request_key');
        $this->choose($attempt, $mission['alternative'])->assertOk()->assertJsonPath('data.xpAwarded', 80);
        $retake = $this->start($mission);

        $this->choose($retake, $mission['alternative'])->assertOk()->assertJsonPath('data.xpAwarded', 0)->assertJsonPath('data.xpTotal', 80);

        $this->assertDatabaseCount('xp_transactions', 1);
    }

    public function test_missing_entry_does_not_create_an_attempt(): void
    {
        $mission = $this->mission();
        $mission['entry']->update(['is_entry' => false]);

        $this->actingAs($mission['user'])->postJson('/api/scenarios/'.$mission['scenario']->id.'/attempts')->assertUnprocessable();

        $this->assertDatabaseCount('user_scenario_attempts', 0);
    }

    public function test_terminal_submission_refreshes_journey_completion(): void
    {
        $mission = $this->mission();
        $quiz = Quiz::create(['journey_id' => $mission['journey']->id, 'title' => 'Quiz', 'is_published' => true]);
        QuizAttempt::create(['user_id' => $mission['user']->id, 'quiz_id' => $quiz->id, 'is_passed' => true, 'completed_at' => now()]);
        $attempt = $this->start($mission);

        $this->choose($attempt, $mission['alternative'])->assertOk()->assertJsonPath('data.xpAwarded', 80);

        $this->assertDatabaseHas('user_journey_progress', ['user_id' => $mission['user']->id, 'journey_id' => $mission['journey']->id, 'status' => 'completed']);
    }

    public function test_related_material_disappears_when_unpublished_or_moved_to_another_journey(): void
    {
        $mission = $this->mission();
        $mission['lesson']->update(['is_published' => false]);
        $attempt = UserScenarioAttempt::create(['user_id' => $mission['user']->id, 'scenario_id' => $mission['scenario']->id]);
        $this->actingAs($mission['user']);
        $this->choose($attempt->id, $mission['first'])->assertOk()->assertJsonPath('data.choice.relatedMaterial', null);
        $otherJourney = $mission['journey']->replicate();
        $otherJourney->slug = 'other-journey';
        $otherJourney->save();
        $mission['lesson']->update(['is_published' => true, 'journey_id' => $otherJourney->id]);

        $this->getJson('/api/scenarios/attempts/'.$attempt->id)->assertOk()->assertJsonPath('data.decisions.0.relatedMaterial', null);
    }

    public function test_admin_can_save_url_derived_parents_metadata_and_preserve_an_absent_cover(): void
    {
        $mission = $this->mission();
        $admin = User::factory()->create(['role' => 'admin']);
        $id = $mission['scenario']->id;
        $this->actingAs($admin)->putJson("/api/admin/scenarios/{$id}", [
            'title' => 'Updated mission', 'journeyId' => $mission['journey']->id,
            'isPublished' => true, 'estimatedDurationMinutes' => 9,
        ])->assertOk()->assertJsonPath('data.coverImage', '/cover.jpg')->assertJsonPath('data.estimatedDurationMinutes', 9);
        $situation = $this->postJson("/api/admin/scenarios/{$id}/situations", ['storyText' => 'New node'])
            ->assertCreated()->json('data.id');
        $this->postJson("/api/admin/scenarios/{$id}/situations/{$situation}/choices", [
            'choiceText' => 'Reflect', 'feedbackTitle' => 'Good', 'feedbackBody' => 'Thoughtful',
            'relatedLessonId' => $mission['lesson']->id, 'nextSituationId' => $mission['end']->id,
        ])->assertCreated()->assertJsonPath('data.relatedLessonId', $mission['lesson']->id);

        $this->getJson('/api/admin/scenarios')->assertOk()->assertJsonPath('data.0.situationCount', 3);
        $this->assertDatabaseHas('scenarios', ['id' => $id, 'estimated_duration_minutes' => 9, 'cover_image' => '/cover.jpg']);
    }

    public function test_admin_rejects_mismatched_nested_parents_and_foreign_branches_and_materials(): void
    {
        $mission = $this->mission();
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $other = Scenario::create(['journey_id' => $mission['journey']->id, 'title' => 'Other']);
        $foreign = ScenarioSituation::create(['scenario_id' => $other->id, 'story_text' => 'Foreign']);
        $base = '/api/admin/scenarios/'.$mission['scenario']->id.'/situations/';
        $body = ['choiceText' => 'Choose', 'feedbackTitle' => 'Good', 'feedbackBody' => 'Specific feedback'];

        $this->putJson($base.$foreign->id, ['storyText' => 'Moved'])->assertNotFound();
        $this->deleteJson($base.$foreign->id)->assertNotFound();
        $this->postJson($base.$foreign->id.'/choices', $body)->assertNotFound();
        $this->putJson($base.$mission['end']->id.'/choices/'.$mission['first']->id, $body)->assertNotFound();
        $this->deleteJson($base.$mission['end']->id.'/choices/'.$mission['first']->id)->assertNotFound();
        $this->postJson($base.$mission['entry']->id.'/choices', array_merge($body, ['nextSituationId' => $foreign->id]))
            ->assertUnprocessable()->assertJsonValidationErrors('nextSituationId');
        $otherJourney = $mission['journey']->replicate();
        $otherJourney->slug = 'other';
        $otherJourney->save();
        $foreignLesson = Lesson::create(['journey_id' => $otherJourney->id, 'title' => 'Other lesson', 'order' => 1]);
        $this->postJson($base.$mission['entry']->id.'/choices', array_merge($body, ['relatedLessonId' => $foreignLesson->id]))
            ->assertUnprocessable()->assertJsonValidationErrors('relatedLessonId');

        $this->assertModelExists($foreign);
        $this->assertDatabaseHas('scenario_choices', ['id' => $mission['first']->id, 'situation_id' => $mission['entry']->id]);
    }

    public function test_unfinished_map_returns_entry_without_feedback_and_completion_stays_blocked_mid_branch(): void
    {
        $mission = $this->mission();
        $attempt = $this->start($mission);

        $this->getJson("/api/scenarios/attempts/{$attempt}?demo=1")->assertOk()
            ->assertJsonCount(0, 'data.decisions')
            ->assertJsonPath('data.nextSituation.id', $mission['entry']->id)
            ->assertJsonMissingPath('data.nextSituation.choices.0.feedbackBody');
        $this->choose($attempt, $mission['first'])->assertOk();
        $this->postJson("/api/scenarios/attempts/{$attempt}/complete")->assertUnprocessable();

        $this->assertDatabaseHas('user_scenario_attempts', ['id' => $attempt, 'is_completed' => false]);
        $this->assertDatabaseCount('xp_transactions', 0);
    }

    public function test_explicit_completion_can_finalize_a_stored_terminal_decision_only_once(): void
    {
        $mission = $this->mission();
        $attempt = $this->start($mission);
        UserScenarioAttempt::findOrFail($attempt)->choices()->create([
            'situation_id' => $mission['entry']->id, 'choice_id' => $mission['alternative']->id,
        ]);

        $this->postJson("/api/scenarios/attempts/{$attempt}/complete")->assertOk()
            ->assertJsonPath('data.isCompleted', true)->assertJsonPath('data.xpAwarded', 80);
        $this->postJson("/api/scenarios/attempts/{$attempt}/complete")->assertOk()
            ->assertJsonPath('data.xpAwarded', 0)->assertJsonPath('data.xpTotal', 80);

        $this->assertDatabaseCount('xp_transactions', 1);
    }

    public function test_score_overflow_rolls_back_the_decision(): void
    {
        $mission = $this->mission();
        $mission['first']->update(['respect_impact' => 100]);
        $attempt = $this->start($mission);
        UserScenarioAttempt::findOrFail($attempt)->update(['respect_score' => 65500]);

        $this->choose($attempt, $mission['first'])->assertUnprocessable();

        $this->assertDatabaseCount('user_scenario_choices', 0);
        $this->assertDatabaseHas('user_scenario_attempts', ['id' => $attempt, 'respect_score' => 65500]);
    }

    public function test_daily_cap_returns_only_the_xp_actually_recorded(): void
    {
        $mission = $this->mission();
        XpTransaction::create(['user_id' => $mission['user']->id, 'amount' => 1990, 'reason' => 'fixture']);
        $mission['user']->update(['xp_total' => 1990]);
        $attempt = $this->start($mission);

        $this->choose($attempt, $mission['alternative'])->assertOk()->assertJsonPath('data.xpAwarded', 10)->assertJsonPath('data.xpTotal', 2000);

        $this->assertDatabaseHas('xp_transactions', ['reason' => 'scenario_completed', 'amount' => 10]);
    }
}
