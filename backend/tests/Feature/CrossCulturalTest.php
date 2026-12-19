<?php

namespace Tests\Feature;

use App\Models\Achievement;
use App\Models\Category;
use App\Models\Country;
use App\Models\CrossCulturalChallenge;
use App\Models\CrossCulturalChoice;
use App\Models\CrossCulturalCompletion;
use App\Models\CrossCulturalSituation;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizAnswer;
use App\Models\QuizAttempt;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\Scenario;
use App\Models\User;
use App\Models\UserScenarioAttempt;
use App\Services\AchievementService;
use App\Services\ProgressionService;
use App\Services\ProgressService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Cross-Cultural Challenge: unlock from authoritative Culture Path
 * completion, publication safety, idempotent rewards, dynamic pairs.
 */
class CrossCulturalTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['role' => 'user']);
        $this->user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);
    }

    private function country(string $name): Country
    {
        return Country::create([
            'name' => $name, 'slug' => strtolower(str_replace(' ', '-', $name)).'-'.uniqid(),
            'flag_emoji' => '🏳️', 'introduction' => 'Intro', 'sort_order' => 0, 'is_published' => true,
        ]);
    }

    private function journey(Country $country, int $order): Journey
    {
        $category = Category::create([
            'name' => 'Cat '.$country->id.'-'.$order, 'slug' => 'cat-'.$country->id.'-'.$order, 'description' => 'D',
        ]);

        return Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => "Journey {$order}", 'slug' => "j-{$country->id}-{$order}",
            'description' => 'D', 'difficulty' => 'beginner',
            'sort_order' => $order, 'is_published' => true, 'is_required' => true, 'xp_reward' => 50,
        ]);
    }

    /** Mark a journey fully completed for the user (all four stages). */
    private function completeJourney(Journey $journey): void
    {
        $service = app(ProgressionService::class);
        $lesson = Lesson::create([
            'journey_id' => $journey->id, 'title' => 'M', 'order' => 1,
            'is_published' => true, 'is_required' => true,
        ]);
        app(ProgressService::class)->completeLesson($this->user, $lesson);
        $service->completePractice($this->user, $journey);

        $scenario = Scenario::create(['journey_id' => $journey->id, 'title' => 'S', 'is_published' => true]);
        UserScenarioAttempt::create([
            'user_id' => $this->user->id, 'scenario_id' => $scenario->id,
            'started_at' => now(), 'completed_at' => now(), 'is_completed' => true,
        ]);

        $quiz = Quiz::create([
            'journey_id' => $journey->id, 'title' => 'Q', 'xp_reward' => 0,
            'pass_threshold' => 70, 'is_published' => true,
        ]);
        $question = QuizQuestion::create(['quiz_id' => $quiz->id, 'question_text' => 'Q', 'order' => 1]);
        $option = QuizOption::create(['question_id' => $question->id, 'option_text' => 'R', 'is_correct' => true]);
        $attempt = QuizAttempt::create([
            'user_id' => $this->user->id, 'quiz_id' => $quiz->id, 'total' => 1, 'score' => 1,
            'is_passed' => true, 'started_at' => now(), 'completed_at' => now(),
        ]);
        QuizAnswer::create([
            'attempt_id' => $attempt->id, 'question_id' => $question->id,
            'option_id' => $option->id, 'is_correct' => true,
        ]);

        $service->refreshJourneyCompletion($this->user, $journey);
    }

    private function situation(CrossCulturalChallenge $challenge, int $order, string $topic = 'greetings'): CrossCulturalSituation
    {
        return CrossCulturalSituation::create([
            'challenge_id' => $challenge->id, 'order' => $order,
            'title' => 'Situation '.$order, 'situation' => "Story {$order}",
            'learning_objective' => 'Objective '.$order, 'related_topic' => $topic,
            'culture_a_context' => 'Context A', 'culture_b_context' => 'Context B',
            'note' => 'Note '.$order,
        ]);
    }

    private function choice(CrossCulturalSituation $situation, int $order = 1, array $attributes = []): CrossCulturalChoice
    {
        return CrossCulturalChoice::create(array_merge([
            'situation_id' => $situation->id, 'sort_order' => $order,
            'text' => 'Choice '.$order, 'suitability' => 'acceptable',
            'feedback' => 'Feedback '.$order, 'cultural_reason' => 'Reason '.$order,
        ], $attributes));
    }

    /** One choice id per situation — the complete, valid answer set. */
    private function answers(CrossCulturalChallenge $challenge): array
    {
        return $challenge->situations()->with('choices')->get()
            ->map(fn (CrossCulturalSituation $situation) => (int) $situation->choices->first()->id)
            ->values()->all();
    }

    private function challenge(Country $a, Country $b, ?string $slug = null): CrossCulturalChallenge
    {
        // Popular pairs keep at least three situations so they can publish.
        $challenge = CrossCulturalChallenge::create([
            'slug' => $slug ?? 'pair-'.uniqid(),
            'title' => 'Two Cultures', 'title_id' => 'Dua Budaya',
            'description' => 'A cross-cultural story.', 'description_id' => 'Cerita lintas budaya.',
            'country_a_id' => $a->id, 'country_b_id' => $b->id,
            'estimated_minutes' => 5, 'sort_order' => 0, 'is_published' => false,
        ]);

        return $challenge;
    }

    private function publish(CrossCulturalChallenge $challenge): CrossCulturalChallenge
    {
        foreach ([1, 2, 3] as $order) {
            $situation = $this->situation($challenge, $order);
            $this->choice($situation, 1, ['suitability' => 'highly_appropriate']);
            $this->choice($situation, 2, ['suitability' => 'less_appropriate']);
        }
        $challenge->update(['is_published' => true]);

        return $challenge;
    }

    public function test_catalogue_locked_until_two_culture_paths_are_completed(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b));

        $this->actingAs($this->user)->getJson('/api/cross-cultural')->assertOk()
            ->assertJsonPath('data.challenges.0.status', 'locked')
            ->assertJsonPath('data.challenges.0.unlocked', false);

        // Only one country completed — still locked.
        $this->completeJourney($this->journey($a, 1));
        $this->actingAs($this->user)->getJson('/api/cross-cultural')->assertOk()
            ->assertJsonPath('data.challenges.0.unlocked', false);

        // Second country completes — the pair unlocks (core learning was never gated).
        $this->completeJourney($this->journey($b, 1));
        $this->actingAs($this->user)->getJson('/api/cross-cultural')->assertOk()
            ->assertJsonPath('data.challenges.0.status', 'available')
            ->assertJsonPath('data.challenges.0.unlocked', true);

        $this->assertDatabaseCount('cross_cultural_completions', 0);
        $this->assertSame($challenge->id, CrossCulturalChallenge::where('slug', $challenge->slug)->firstOrFail()->id);
    }

    public function test_locked_challenge_content_is_rejected(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $c = $this->country('Gamma');
        $this->publish($this->challenge($a, $b, 'locked-pair'));

        // One country completed: the pair must stay locked even with progress.
        $this->completeJourney($this->journey($a, 1));

        $this->actingAs($this->user)->getJson('/api/cross-cultural/locked-pair')->assertForbidden()
            ->assertJsonPath('code', 'CHALLENGE_LOCKED');
        $this->actingAs($this->user)->postJson('/api/cross-cultural/locked-pair/complete', ['answers' => [1, 2, 3]])
            ->assertForbidden()
            ->assertJsonPath('code', 'CHALLENGE_LOCKED');

        // The third country being completed does not reopen an alpha-beta pair.
        $this->completeJourney($this->journey($c, 1));
        $this->actingAs($this->user)->getJson('/api/cross-cultural/locked-pair')->assertForbidden();
    }

    public function test_unlocked_challenge_directories_and_after_completing_third_country(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $c = $this->country('Gamma');
        $this->publish($this->challenge($b, $c, 'beta-gamma'));

        $this->completeJourney($this->journey($a, 1));
        $this->actingAs($this->user)->getJson('/api/cross-cultural')->assertOk()
            ->assertJsonPath('data.challenges', fn (array $challenges) => count($challenges) === 1)
            ->assertJsonPath('data.challenges.0.unlocked', false);

        $this->completeJourney($this->journey($b, 1));
        $this->completeJourney($this->journey($c, 1));

        // Completing a third country dynamically opens its existing pairs.
        $this->completeJourney($this->journey($a, 2));
        $this->actingAs($this->user)->getJson('/api/cross-cultural')->assertOk()
            ->assertJsonPath('data.challenges.0.status', 'available')
            ->assertJsonPath('data.challenges.0.unlocked', true);
    }

    public function test_unpublished_challenge_is_hidden_and_inaccessible(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $this->completeJourney($this->journey($a, 1));
        $this->completeJourney($this->journey($b, 1));

        // Published but never made public.
        $this->challenge($a, $b, 'draft-pair');

        $this->actingAs($this->user)->getJson('/api/cross-cultural')->assertOk()
            ->assertJsonPath('data.challenges', []);
        $this->actingAs($this->user)->getJson('/api/cross-cultural/draft-pair')->assertNotFound();

        $this->assertDatabaseCount('cross_cultural_completions', 0);
        $this->assertSame(0, DB::table('xp_transactions')
            ->where('reason', 'cross_cultural_completed')->count());
    }

    public function test_completion_records_once_awards_xp_once_and_replays_are_no_ops(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));
        $this->completeJourney($this->journey($a, 1));
        $this->completeJourney($this->journey($b, 1));

        $answers = $this->answers($challenge);

        $response = $this->actingAs($this->user)
            ->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $answers])
            ->assertOk()
            ->assertJsonPath('data.challengeId', $challenge->id)
            ->assertJsonPath('data.xpAwarded', 150)
            ->assertJsonPath('data.alreadyCompleted', false);

        $this->assertSame(1, CrossCulturalCompletion::count());
        $this->assertEquals($response->json('data.xpTotal'), $this->user->fresh()->xp_total);

        // Replay: no new completion, no new XP.
        $replay = $this->actingAs($this->user)
            ->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $answers])
            ->assertOk()
            ->assertJsonPath('data.xpAwarded', 0)
            ->assertJsonPath('data.alreadyCompleted', true);

        $this->assertSame(1, CrossCulturalCompletion::count());
        $this->assertSame($response->json('data.xpTotal'), $replay->json('data.xpTotal'));
        $this->assertSame(1, collect(DB::table('xp_transactions')->get())
            ->where('reason', 'cross_cultural_completed')->count());
    }

    public function test_invalid_answers_are_rejected(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));
        $this->completeJourney($this->journey($a, 1));
        $this->completeJourney($this->journey($b, 1));

        $situation = $challenge->situations()->with('choices')->orderBy('order')->firstOrFail();
        $second = $situation->choices->last();

        // Two answers for the same situation are invalid even though both
        // choices belong to the challenge.
        $allSituationChoices = $challenge->situations()->with('choices')->get()
            ->flatMap(fn (CrossCulturalSituation $s) => $s->choices);
        $otherSituationChoice = $allSituationChoices->filter(fn ($c) => $c->situation_id !== $situation->id)->first();

        $this->actingAs($this->user)
            ->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => [$situation->choices->first()->id, $second->id, $otherSituationChoice->id]])
            ->assertStatus(422)
            ->assertJsonPath('code', 'INVALID_ANSWER');
        $this->assertDatabaseCount('cross_cultural_completions', 0);

        // A choice from another challenge is rejected outright.
        $foreign = $this->otherChallengeChoice($a, $b);
        $this->actingAs($this->user)
            ->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $this->answers($challenge)])
            ->assertOk();
        CrossCulturalCompletion::query()->delete();
        DB::table('xp_transactions')->delete();

        $this->actingAs($this->user)
            ->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => [$this->answers($challenge)[0], $foreign->id]])
            ->assertStatus(422);
        $this->assertDatabaseCount('cross_cultural_completions', 0);

        // Answers must cover every situation.
        $this->actingAs($this->user)
            ->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => [$this->answers($challenge)[0]]])
            ->assertStatus(422)
            ->assertJsonPath('code', 'ANSWERS_INCOMPLETE');
        $this->assertDatabaseCount('cross_cultural_completions', 0);
        $this->assertSame(0, DB::table('xp_transactions')
            ->where('reason', 'cross_cultural_completed')->count());
    }

    private function otherChallengeChoice(Country $a, Country $b): CrossCulturalChoice
    {
        $other = $this->challenge($b, $a, 'gamma-alpha');
        $situation = $this->situation($other, 1);

        return $this->choice($situation, 1);
    }

    public function test_passport_payload_contains_cross_cultural_section(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));

        $this->completeJourney($this->journey($a, 1));
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.crossCultural.stamps', [])
            ->assertJsonPath('data.crossCultural.available', []);

        $this->completeJourney($this->journey($b, 1));

        // The unlocked-but-uncompleted pair appears as available.
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.crossCultural.available.0.id', $challenge->id)
            ->assertJsonPath('data.crossCultural.stamps', []);

        // Completing the challenge earns the cross-cultural stamp exactly once.
        $this->actingAs($this->user)->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $this->answers($challenge)])
            ->assertOk();

        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.crossCultural.stamps.0.id', $challenge->id);
        $this->assertSame(1, CrossCulturalCompletion::count());
    }

    public function test_cross_cultural_achievement_counts_only_published_completions(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $c = $this->country('Gamma');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));
        $this->completeJourney($this->journey($a, 1));
        $this->completeJourney($this->journey($b, 1));

        // An unpublished challenge cannot be completed at all — so it can
        // never count towards (or block) achievements.
        $this->challenge($b, $c, 'beta-gamma');
        $inside = CrossCulturalChallenge::where('slug', 'beta-gamma')->firstOrFail();
        $this->publish($inside);
        $inside->update(['is_published' => false]);
        $this->completeJourney($this->journey($c, 1));
        $this->actingAs($this->user)->getJson('/api/cross-cultural/beta-gamma')->assertNotFound();
        $this->actingAs($this->user)->postJson('/api/cross-cultural/beta-gamma/complete', ['answers' => $this->answers($inside)])
            ->assertNotFound();

        $this->actingAs($this->user)->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $this->answers($challenge)])
            ->assertOk();

        // Only the published completion exists, so a two-completion
        // requirement stays locked and a one-completion requirement unlocks.
        $final = Achievement::create([
            'slug' => 'culture-bridge-builder', 'name' => 'Bridge Builder',
            'description' => 'Complete two cross-cultural challenges.',
            'icon' => 'bridge', 'xp_reward' => 0,
            'requirement_type' => 'cross_cultural_challenges_completed', 'requirement_value' => 2,
        ]);
        $first = Achievement::create([
            'slug' => 'culture-connector', 'name' => 'Culture Connector',
            'description' => 'Complete your first cross-cultural challenge.',
            'icon' => 'bridge', 'xp_reward' => 0,
            'requirement_type' => 'cross_cultural_challenges_completed', 'requirement_value' => 1,
        ]);

        $unlocked = app(AchievementService::class)->evaluate($this->user->fresh());
        $unlockedIds = array_column($unlocked, 'id');
        $this->assertContains($first->id, $unlockedIds, 'Published completion must satisfy the first requirement');
        $this->assertNotContains($final->id, $unlockedIds, 'The unpublished attempt must not count towards the second');
        $this->assertSame(1, DB::table('user_achievements')
            ->where('user_id', $this->user->id)->count());
    }

    public function test_admin_cannot_publish_incomplete_challenge(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $a = $this->country('Alpha');
        $b = $this->country('Beta');

        // Too few situations + missing pairs of choices and feedback.
        $challenge = $this->challenge($a, $b, 'alpha-beta');
        $situation = $this->situation($challenge, 1);
        $this->choice($situation, 1, ['feedback' => 'Feedback 1']);

        $this->actingAs($admin)->putJson("/api/admin/cross-cultural-challenges/{$challenge->id}", [
            'slug' => 'alpha-beta', 'title' => 'Two Cultures', 'titleId' => 'Dua Budaya',
            'description' => 'A cross-cultural story.', 'descriptionId' => 'Cerita lintas budaya.',
            'countryA' => $a->id, 'countryB' => $b->id,
            'estimatedMinutes' => 5, 'sortOrder' => 0, 'isPublished' => true,
        ])->assertStatus(422)
            ->assertJsonPath('code', 'CHALLENGE_NOT_READY')
            ->assertJsonPath('issues', fn (array $issues) => count($issues) > 0);

        $challenge->refresh();
        $this->assertFalse($challenge->is_published, 'Failed publication must roll back the update');
    }

    public function test_admin_can_publish_complete_challenge(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->challenge($a, $b, 'alpha-beta');

        foreach ([1, 2, 3] as $order) {
            $situation = $this->situation($challenge, $order);
            $this->choice($situation, 1, ['suitability' => 'highly_appropriate']);
            $this->choice($situation, 2, ['suitability' => 'less_appropriate']);
        }

        $this->actingAs($admin)->putJson("/api/admin/cross-cultural-challenges/{$challenge->id}", [
            'slug' => 'alpha-beta', 'title' => 'Two Cultures', 'titleId' => 'Dua Budaya',
            'description' => 'A cross-cultural story.', 'descriptionId' => 'Cerita lintas budaya.',
            'countryA' => $a->id, 'countryB' => $b->id,
            'estimatedMinutes' => 5, 'sortOrder' => 0, 'isPublished' => true,
        ])->assertOk()
            ->assertJsonPath('data.isPublished', true);
    }

    public function test_admin_endpoints_reject_guests(): void
    {
        $this->getJson('/api/admin/cross-cultural-challenges')->assertUnauthorized();
    }
}
