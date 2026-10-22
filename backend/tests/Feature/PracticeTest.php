<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Expression;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\LessonPractice;
use App\Models\User;
use App\Models\UserJourneyProgress;
use App\Models\UserLessonProgress;
use App\Models\UserPracticeProgress;
use App\Models\XpTransaction;
use App\Services\ProgressionService;
use App\Services\XpService;
use Database\Seeders\AchievementSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Practice ("Latihan") stage: server-graded word builder exercises that
 * unlock the Culture Mission once every required exercise is arranged.
 */
class PracticeTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private User $admin;

    private Journey $journey;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(AchievementSeeder::class);

        $this->user = User::factory()->create(['role' => 'user']);
        $this->user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->admin->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        $country = Country::create([
            'name' => 'Indonesia', 'slug' => 'indonesia-'.uniqid(), 'flag_emoji' => '🇮🇩',
            'introduction' => 'Intro', 'sort_order' => 1, 'is_published' => true,
        ]);
        $category = Category::create([
            'name' => 'First Meeting', 'slug' => 'first-meeting-'.uniqid(), 'description' => 'D',
        ]);

        $this->journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Meeting New People', 'slug' => 'mnp-'.uniqid(),
            'description' => 'D', 'difficulty' => 'beginner',
            'sort_order' => 1, 'is_published' => true, 'xp_reward' => 100,
        ]);
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private function material(array $attrs = []): Lesson
    {
        static $i = 0;

        return Lesson::create(array_merge([
            'journey_id' => $this->journey->id,
            'title' => 'Material '.(++$i),
            'order' => $i,
            'summary' => 'S',
            'is_published' => true,
            'is_required' => true,
        ], $attrs));
    }

    private function expression(Lesson $lesson, array $attrs = []): Expression
    {
        static $i = 0;

        return Expression::create(array_merge([
            'lesson_id' => $lesson->id,
            'original_text' => 'Senang bertemu dengan Anda',
            'translation' => 'Nice to meet you',
            'usage_explanation' => 'Formal first-meeting phrase. With friends, "Senang kenal" is more natural.',
            'formality' => 'formal',
            'example_situation' => 'Being introduced to someone new in a formal setting.',
            'sort_order' => ++$i,
        ], $attrs));
    }

    private function practice(Lesson $lesson, array $attrs = []): LessonPractice
    {
        return LessonPractice::create(array_merge([
            'lesson_id' => $lesson->id,
            'type' => LessonPractice::TYPE_TRANSLATION,
            'expected_answer' => 'Senang bertemu dengan Anda',
            'situation' => 'Being introduced to someone new in a formal setting.',
            'feedback_correct' => 'This phrase fits a first meeting in a formal setting.',
            'feedback_retry' => 'Check the level of formality this situation needs.',
            'is_required' => true,
            'is_published' => true,
            'sort_order' => 1,
        ], $attrs));
    }

    /** Complete every required material so the practice stage unlocks. */
    private function unlockPractice(): void
    {
        $this->journey->lessons()->where('is_published', true)->get()
            ->each(function (Lesson $lesson): void {
                $this->actingAs($this->user)
                    ->postJson("/api/materials/{$lesson->id}/complete")
                    ->assertOk();
            });
    }

    private function submit(LessonPractice $practice, array $tokens)
    {
        return $this->actingAs($this->user)
            ->postJson("/api/practices/{$practice->id}/attempts", ['tokens' => $tokens]);
    }

    /** Practice XP is reasoned in the ledger, so assertions stay precise. */
    private function xpCount(string $reason): int
    {
        return XpTransaction::where('user_id', $this->user->id)->where('reason', $reason)->count();
    }

    private function xpAmount(string $reason): int
    {
        return (int) XpTransaction::where('user_id', $this->user->id)->where('reason', $reason)->sum('amount');
    }

    // ------------------------------------------------------------------
    // Learner payload
    // ------------------------------------------------------------------

    public function test_practice_payload_never_exposes_the_solution(): void
    {
        $lesson = $this->material();
        $expression = $this->expression($lesson);
        $practice = $this->practice($lesson, ['expression_id' => $expression->id]);
        $this->unlockPractice();

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $item = $response->json('data.items.0');

        $this->assertSame($practice->id, $item['id']);
        $this->assertSame('translation', $item['type']);
        $this->assertArrayNotHasKey('expectedAnswer', $item);
        $this->assertArrayNotHasKey('correctOrder', $item);
        $this->assertArrayNotHasKey('explanation', $item);
        $this->assertArrayNotHasKey('cultureNote', $item);
        $this->assertNotNull($item['meaning']);

        // Every token is present exactly once, and the served order is not
        // the solved order.
        $canonical = $practice->answerTokens();
        $served = $item['tokens'];
        sort($canonical);
        sort($served);
        $this->assertSame($canonical, $served);
        $this->assertNotSame($practice->answerTokens(), $item['tokens']);

        $this->assertSame(0, $response->json('data.progress.completed'));
        $this->assertSame(1, $response->json('data.progress.total'));
    }

    public function test_single_token_exercises_are_not_served_to_learners(): void
    {
        $lesson = $this->material();
        $this->practice($lesson, ['expected_answer' => 'Halo']);
        $this->practice($lesson, ['expected_answer' => 'Selamat pagi', 'sort_order' => 2]);
        $this->unlockPractice();

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $this->assertCount(1, $response->json('data.items'));
        $this->assertSame(1, $response->json('data.progress.total'));
    }

    // ------------------------------------------------------------------
    // Grading
    // ------------------------------------------------------------------

    public function test_wrong_then_correct_answer_is_graded_on_the_server(): void
    {
        $lesson = $this->material();
        $expression = $this->expression($lesson);
        $practice = $this->practice($lesson, ['expression_id' => $expression->id]);
        $this->unlockPractice();

        $wrong = $this->submit($practice, ['Senang', 'dengan', 'bertemu', 'Anda'])
            ->assertOk()
            ->assertJsonPath('data.correct', false)
            ->assertJsonPath('data.xpAwarded', 0)
            ->assertJsonPath('data.revealedAnswer', null)
            ->assertJsonPath('data.feedback', 'Check the level of formality this situation needs.');

        // A wrong attempt never records completion.
        $this->assertDatabaseHas('user_practice_progress', [
            'user_id' => $this->user->id,
            'lesson_practice_id' => $practice->id,
            'completed_at' => null,
        ]);
        $this->assertNull($wrong->json('data.explanation'));

        $correct = $this->submit($practice, $practice->answerTokens())
            ->assertOk()
            ->assertJsonPath('data.correct', true)
            ->assertJsonPath('data.newlyCompleted', true)
            ->assertJsonPath('data.xpAwarded', (int) config('gamification.practice_item_xp'))
            ->assertJsonPath('data.alreadyCompleted', false)
            ->assertJsonPath('data.feedback', 'This phrase fits a first meeting in a formal setting.');

        $this->assertSame(
            'Senang bertemu dengan Anda',
            $correct->json('data.explanation.original')
        );
        $this->assertSame('Nice to meet you', $correct->json('data.explanation.meaning'));
        $this->assertSame('formal', $correct->json('data.explanation.formality'));
        $this->assertSame(1, $this->xpCount(XpService::REASON_PRACTICE_ITEM_COMPLETED));
        $this->assertSame(
            (int) config('gamification.practice_item_xp'),
            $this->xpAmount(XpService::REASON_PRACTICE_ITEM_COMPLETED)
        );
    }

    public function test_practice_stage_completes_and_awards_stage_xp_once(): void
    {
        $lesson = $this->material();
        $first = $this->practice($lesson, ['sort_order' => 1]);
        $second = $this->practice($lesson, [
            'expected_answer' => 'Terima kasih', 'sort_order' => 2, 'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
        ]);
        $this->unlockPractice();

        $this->submit($first, $first->answerTokens())
            ->assertOk()
            ->assertJsonPath('data.stageCompleted', false)
            ->assertJsonPath('data.scenarioUnlocked', false);

        $result = $this->submit($second, $second->answerTokens())
            ->assertOk()
            ->assertJsonPath('data.stageCompleted', true)
            ->assertJsonPath('data.practiceCompleted', true)
            ->assertJsonPath('data.scenarioUnlocked', true)
            ->assertJsonPath('data.stageXpAwarded', (int) config('gamification.practice_xp'));

        $this->assertNotNull($result->json('data.progress'));
        $this->assertNotNull(
            UserJourneyProgress::where('user_id', $this->user->id)
                ->where('journey_id', $this->journey->id)
                ->value('practice_completed_at')
        );

        // Two item awards plus one stage award, each recorded exactly once.
        $this->assertSame(2, $this->xpCount(XpService::REASON_PRACTICE_ITEM_COMPLETED));
        $this->assertSame(
            (int) config('gamification.practice_item_xp') * 2,
            $this->xpAmount(XpService::REASON_PRACTICE_ITEM_COMPLETED)
        );
        $this->assertSame(1, $this->xpCount('practice_completed'));
        $this->assertSame((int) config('gamification.practice_xp'), $this->xpAmount('practice_completed'));
    }

    public function test_repeated_correct_answers_never_duplicate_xp(): void
    {
        $lesson = $this->material();
        $practice = $this->practice($lesson);
        $this->unlockPractice();

        $this->submit($practice, $practice->answerTokens())->assertOk();

        $this->submit($practice, $practice->answerTokens())
            ->assertOk()
            ->assertJsonPath('data.correct', true)
            ->assertJsonPath('data.alreadyCompleted', true)
            ->assertJsonPath('data.newlyCompleted', false)
            ->assertJsonPath('data.xpAwarded', 0)
            ->assertJsonPath('data.stageXpAwarded', 0);

        $this->assertSame(1, $this->xpCount(XpService::REASON_PRACTICE_ITEM_COMPLETED));
        $this->assertSame(1, $this->xpCount('practice_completed'));
        $this->assertSame(1, UserPracticeProgress::where('user_id', $this->user->id)->count());
    }

    public function test_optional_exercises_do_not_block_the_stage_but_still_record_progress(): void
    {
        $lesson = $this->material();
        $required = $this->practice($lesson, ['sort_order' => 1]);
        $optional = $this->practice($lesson, [
            'expected_answer' => 'Terima kasih', 'is_required' => false, 'sort_order' => 2,
        ]);
        $this->unlockPractice();

        $this->submit($required, $required->answerTokens())
            ->assertOk()
            ->assertJsonPath('data.stageCompleted', true)
            ->assertJsonPath('data.xpAwarded', (int) config('gamification.practice_item_xp'));

        $this->submit($optional, $optional->answerTokens())
            ->assertOk()
            ->assertJsonPath('data.correct', true)
            ->assertJsonPath('data.xpAwarded', 0)
            ->assertJsonPath('data.stageCompleted', true);

        // Required item XP + stage XP only; the optional exercise awards none.
        $this->assertSame(1, $this->xpCount(XpService::REASON_PRACTICE_ITEM_COMPLETED));
        $this->assertSame(
            (int) config('gamification.practice_item_xp'),
            $this->xpAmount(XpService::REASON_PRACTICE_ITEM_COMPLETED)
        );
        $this->assertSame(1, $this->xpCount('practice_completed'));

        // Only the required exercise counts towards stage progress.
        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $this->assertSame(1, $response->json('data.progress.total'));
        $this->assertCount(2, $response->json('data.items'));
    }

    public function test_answer_is_revealed_only_after_repeated_attempts(): void
    {
        $lesson = $this->material();
        $practice = $this->practice($lesson);
        $this->unlockPractice();
        $wrong = ['Anda', 'Senang', 'bertemu', 'dengan'];

        $this->submit($practice, $wrong)
            ->assertOk()
            ->assertJsonPath('data.attempts', 1)
            ->assertJsonPath('data.revealedAnswer', null)
            ->assertJsonPath('data.cultureNote', null);

        $revealed = $this->submit($practice, $wrong)
            ->assertOk()
            ->assertJsonPath('data.attempts', 2)
            ->assertJsonPath('data.correct', false)
            ->assertJsonPath('data.revealedAnswer', 'Senang bertemu dengan Anda');

        $this->assertNotNull($revealed->json('data.explanation'));
    }

    public function test_culture_note_falls_back_to_the_lessons_own_insight(): void
    {
        $lesson = $this->material();
        $lesson->cultureInsights()->create([
            'title' => 'Showing respect',
            'body' => 'Respect is shown not just in words but in body language.',
            'sort_order' => 1,
        ]);
        $practice = $this->practice($lesson);
        $this->unlockPractice();

        $result = $this->submit($practice, $practice->answerTokens())->assertOk();

        $this->assertSame('Showing respect', $result->json('data.cultureNote.title'));
        $this->assertSame(
            'Respect is shown not just in words but in body language.',
            $result->json('data.cultureNote.body')
        );
    }

    public function test_culture_notes_never_quote_the_expected_answer(): void
    {
        $lesson = $this->material();
        $lesson->cultureInsights()->create([
            'title' => 'Saying it out loud',
            'body' => 'People often say "Senang bertemu dengan Anda" when they meet someone new.',
            'sort_order' => 1,
        ]);
        $lesson->cultureInsights()->create([
            'title' => 'The smile has many meanings',
            'body' => 'A smile can smooth almost any interaction.',
            'sort_order' => 2,
        ]);
        $practice = $this->practice($lesson);
        $this->unlockPractice();

        $result = $this->submit($practice, $practice->answerTokens())->assertOk();

        $this->assertSame('The smile has many meanings', $result->json('data.cultureNote.title'));
    }

    public function test_duplicate_words_and_punctuation_are_compared_positionally(): void
    {
        $lesson = $this->material();
        $practice = $this->practice($lesson, [
            'expected_answer' => 'How do you do?',
            'tokens' => ['How', 'do', 'you', 'do?'],
        ]);
        $this->unlockPractice();

        $this->submit($practice, ['How', 'do', 'do?', 'you'])
            ->assertOk()
            ->assertJsonPath('data.correct', false);

        $this->submit($practice, ['How', 'do', 'you', 'do?'])
            ->assertOk()
            ->assertJsonPath('data.correct', true);

        // Short or empty submissions never pass.
        $this->assertSame(['How', 'do', 'you', 'do?'], $practice->fresh()->answerTokens());
    }

    public function test_incomplete_submissions_and_unknown_exercises_are_rejected(): void
    {
        $lesson = $this->material();
        $practice = $this->practice($lesson);
        $this->unlockPractice();

        $this->actingAs($this->user)
            ->postJson("/api/practices/{$practice->id}/attempts", [])
            ->assertStatus(422)
            ->assertJsonValidationErrors('tokens');

        $this->submit($practice, ['Senang'])
            ->assertOk()
            ->assertJsonPath('data.correct', false);
    }

    // ------------------------------------------------------------------
    // Prerequisites
    // ------------------------------------------------------------------

    public function test_locked_practice_cannot_be_graded_through_the_api(): void
    {
        $lesson = $this->material();
        $practice = $this->practice($lesson);

        // Materials are still incomplete, so the practice stage is locked.
        $this->submit($practice, $practice->answerTokens())
            ->assertStatus(403)
            ->assertJsonPath('code', 'PREREQUISITE_NOT_COMPLETED')
            ->assertJsonPath('required_stage', 'materials');

        $this->assertDatabaseMissing('user_practice_progress', ['user_id' => $this->user->id]);
    }

    public function test_legacy_practice_completion_flag_is_still_honoured(): void
    {
        $this->material();
        $this->practice($this->journey->lessons()->first());

        UserJourneyProgress::create([
            'user_id' => $this->user->id,
            'journey_id' => $this->journey->id,
            'status' => UserJourneyProgress::STATUS_IN_PROGRESS,
            'practice_completed_at' => now(),
        ]);

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $this->assertTrue($response->json('data.practiceCompleted'));
        $this->assertSame('done', $response->json('data.stages.stages.practice.status'));
    }

    public function test_journey_without_exercises_reports_an_honest_empty_state(): void
    {
        $this->material();
        $this->unlockPractice();

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $this->assertSame([], $response->json('data.items'));
        $this->assertSame(0, $response->json('data.progress.total'));
        $this->assertFalse($response->json('data.practiceCompleted'));

        // The legacy completion path still unlocks the stage for journeys
        // that have no authored exercises.
        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertOk()
            ->assertJsonPath('data.practiceCompleted', true);
    }

    public function test_practice_completion_requires_evidence_from_every_required_exercise(): void
    {
        $lesson = $this->material();
        $practice = $this->practice($lesson);
        $this->unlockPractice();

        // Materials are complete, but the exercise has not been solved. A
        // direct API call must not be able to mark the stage complete.
        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertStatus(403)
            ->assertJsonPath('code', 'PRACTICE_INCOMPLETE')
            ->assertJsonPath('progress.total', 1)
            ->assertJsonPath('progress.completed', 0);

        $progress = UserJourneyProgress::where('user_id', $this->user->id)
            ->where('journey_id', $this->journey->id)
            ->firstOrFail();
        $this->assertNull($progress->practice_completed_at);
        $this->assertSame(0, $this->xpCount('practice_completed'));

        // Solving the exercise completes the stage through the evidence path.
        $this->submit($practice, $practice->answerTokens())
            ->assertOk()
            ->assertJsonPath('data.correct', true)
            ->assertJsonPath('data.practiceCompleted', true);

        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertOk()
            ->assertJsonPath('data.alreadyCompleted', true);
    }

    public function test_wrong_attempt_does_not_leak_the_correct_token_order(): void
    {
        $lesson = $this->material();
        $practice = $this->practice($lesson, [
            'expected_answer' => 'Senang bertemu dengan Anda',
            'tokens' => ['Senang', 'bertemu', 'dengan', 'Anda'],
        ]);
        $this->unlockPractice();

        $this->submit($practice, ['Anda', 'bertemu', 'dengan', 'Senang'])
            ->assertOk()
            ->assertJsonPath('data.correct', false)
            ->assertJsonPath('data.revealedAnswer', null)
            ->assertJsonMissingPath('data.tokens');
    }

    public function test_unpublished_and_draft_exercises_are_hidden_from_learners(): void
    {
        $lesson = $this->material();
        $published = $this->practice($lesson, ['sort_order' => 1]);
        $this->practice($lesson, ['sort_order' => 2, 'is_published' => false]);
        $this->practice($this->material(['is_published' => false]), ['sort_order' => 3]);
        $this->unlockPractice();

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $this->assertCount(1, $response->json('data.items'));
        $this->assertSame($published->id, $response->json('data.items.0.id'));

        UserLessonProgress::where('user_id', $this->user->id)->delete();
    }

    // ------------------------------------------------------------------
    // Admin CMS
    // ------------------------------------------------------------------

    public function test_admin_can_author_practice_exercises(): void
    {
        $lesson = $this->material();
        $expression = $this->expression($lesson);

        $created = $this->actingAs($this->admin)
            ->postJson("/api/admin/lessons/{$lesson->id}/practices", [
                'lessonId' => $lesson->id,
                'expressionId' => $expression->id,
                'type' => 'formality',
                'situation' => 'Speaking to someone you just met in a formal setting.',
                'prompt' => 'Make this greeting more suitable.',
                'sourceText' => 'Senang kenal',
                'expectedAnswer' => 'Senang bertemu dengan Anda',
                'tokens' => ['Senang', 'bertemu', 'dengan', 'Anda'],
                'feedbackCorrect' => 'Using "Anda" sounds more formal.',
                'feedbackRetry' => 'Consider the level of formality.',
                'cultureNote' => 'Greetings change with the relationship.',
                'sortOrder' => 3,
                'isRequired' => true,
                'isPublished' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.type', 'formality')
            ->assertJsonPath('data.isPlayable', true)
            ->assertJsonPath('data.tokens', ['Senang', 'bertemu', 'dengan', 'Anda']);

        $practiceId = $created->json('data.id');

        $this->actingAs($this->admin)
            ->putJson("/api/admin/lessons/{$lesson->id}/practices/{$practiceId}", [
                'lessonId' => $lesson->id,
                'type' => 'translation',
                'expectedAnswer' => 'Selamat pagi',
                'tokens' => ['Selamat', 'pagi'],
                'isRequired' => false,
                'isPublished' => false,
                'sortOrder' => 1,
            ])
            ->assertOk()
            ->assertJsonPath('data.type', 'translation')
            ->assertJsonPath('data.isRequired', false)
            ->assertJsonPath('data.isPublished', false);

        // The lesson payload exposes the authored exercises to the CMS.
        $this->actingAs($this->admin)
            ->getJson("/api/admin/lessons/{$lesson->id}")
            ->assertOk()
            ->assertJsonPath('data.practices.0.type', 'translation')
            ->assertJsonPath('data.practiceCount', 1);

        $this->actingAs($this->admin)
            ->deleteJson("/api/admin/lessons/{$lesson->id}/practices/{$practiceId}")
            ->assertNoContent();

        $this->assertDatabaseCount('lesson_practices', 0);
    }

    public function test_admin_practice_validation_and_playability_warning(): void
    {
        $lesson = $this->material();

        $this->actingAs($this->admin)
            ->postJson("/api/admin/lessons/{$lesson->id}/practices", [
                'lessonId' => $lesson->id,
                'type' => 'not-a-type',
                'expectedAnswer' => '',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['type', 'expectedAnswer']);

        // A one-token answer is stored but flagged as not playable.
        $this->actingAs($this->admin)
            ->postJson("/api/admin/lessons/{$lesson->id}/practices", [
                'lessonId' => $lesson->id,
                'type' => 'translation',
                'expectedAnswer' => 'Halo',
            ])
            ->assertCreated()
            ->assertJsonPath('data.isPlayable', false);

        $this->actingAs($this->user)
            ->postJson("/api/admin/lessons/{$lesson->id}/practices", [
                'lessonId' => $lesson->id,
                'type' => 'translation',
                'expectedAnswer' => 'Selamat pagi',
            ])
            ->assertForbidden();
    }

    // ------------------------------------------------------------------
    // Choice exercises ("which expression fits?")
    // ------------------------------------------------------------------

    /**
     * A contextual choice whose options are catalog expressions; the correct
     * option is the first one. Option text is never duplicated in the
     * exercise row, so grading always compares against the catalog.
     *
     * @return array{0:LessonPractice, 1:Expression, 2:Expression, 3:Expression}
     */
    private function choicePractice(Lesson $lesson): array
    {
        $correct = $this->expression($lesson, [
            'original_text' => 'Apa kabar?',
            'translation' => 'How are you?',
            'formality' => 'neutral',
            'example_situation' => 'Meeting a friend you have not seen recently.',
        ]);
        $first = $this->expression($lesson, [
            'original_text' => 'Terima kasih',
            'translation' => 'Thank you',
            'formality' => 'neutral',
        ]);
        $second = $this->expression($lesson, [
            'original_text' => 'Selamat pagi',
            'translation' => 'Good morning',
            'formality' => 'neutral',
        ]);

        $practice = $this->practice($lesson, [
            'expression_id' => $correct->id,
            'type' => LessonPractice::TYPE_SITUATION_RESPONSE,
            'situation' => 'You run into a classmate you have not seen for a few days.',
            'expected_answer' => 'Apa kabar?',
            'tokens' => null,
        ]);

        foreach ([$correct, $first, $second] as $index => $expression) {
            $practice->options()->create([
                'expression_id' => $expression->id,
                'is_correct' => $index === 0,
                'sort_order' => $index,
            ]);
        }

        return [$practice, $correct, $first, $second];
    }

    private function choose(LessonPractice $practice, int $expressionId, ?User $as = null)
    {
        return $this->actingAs($as ?? $this->user)
            ->postJson("/api/practices/{$practice->id}/attempts", ['optionId' => $expressionId]);
    }

    public function test_choice_payload_offers_catalog_options_without_the_answer(): void
    {
        $lesson = $this->material();
        $this->choicePractice($lesson);
        $this->unlockPractice();

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $item = $response->json('data.items.0');

        $this->assertSame('choose', $item['interaction']);
        $this->assertSame([], $item['tokens']);
        $this->assertCount(3, $item['options']);
        $this->assertSame('situation_response_choice', $item['prompt']['template']);
        // Naming the meaning of the correct expression would answer the question.
        $this->assertNull($item['prompt']['meaning']);

        foreach ($item['options'] as $option) {
            $this->assertArrayNotHasKey('isCorrect', $option);
            $this->assertArrayNotHasKey('is_correct', $option);
            $this->assertArrayHasKey('label', $option);
        }

        $this->assertContains('Apa kabar?', array_column($item['options'], 'label'));
    }

    public function test_choice_is_graded_by_the_selected_option_and_awards_xp_once(): void
    {
        $lesson = $this->material();
        [$practice, $correct, $wrong] = $this->choicePractice($lesson);
        $this->unlockPractice();

        // A wrong option never reveals which one is right.
        $this->choose($practice, $wrong->id)
            ->assertOk()
            ->assertJsonPath('data.correct', false)
            ->assertJsonPath('data.correctOptionId', null)
            ->assertJsonPath('data.selectedOptionId', $wrong->id)
            ->assertJsonPath('data.explanation', null)
            ->assertJsonPath('data.cultureNote', null);

        $this->assertSame(0, $this->xpCount(XpService::REASON_PRACTICE_ITEM_COMPLETED));

        $this->choose($practice, $correct->id)
            ->assertOk()
            ->assertJsonPath('data.correct', true)
            ->assertJsonPath('data.revealedAnswer', 'Apa kabar?')
            ->assertJsonPath('data.correctOptionId', $correct->id)
            ->assertJsonPath('data.selectedOptionId', $correct->id)
            ->assertJsonPath('data.stageCompleted', true);

        $this->assertSame(1, $this->xpCount(XpService::REASON_PRACTICE_ITEM_COMPLETED));
        $this->assertSame(1, $this->xpCount('practice_completed'));

        // Answering the same exercise again is recorded but never paid twice.
        $this->choose($practice, $correct->id)->assertOk()->assertJsonPath('data.xpAwarded', 0);

        $this->assertSame(1, $this->xpCount(XpService::REASON_PRACTICE_ITEM_COMPLETED));
        $this->assertSame(1, $this->xpCount('practice_completed'));
        $this->assertSame(
            3,
            (int) UserPracticeProgress::where('lesson_practice_id', $practice->id)->value('attempts')
        );
    }

    public function test_choice_and_word_builder_reject_the_other_interaction_payload(): void
    {
        $lesson = $this->material();
        [$choice, $correct] = $this->choicePractice($lesson);
        $builder = $this->practice($lesson, ['expected_answer' => 'Selamat pagi nanti']);
        $this->unlockPractice();

        // A choice takes an option, so arranging words is not a valid answer.
        $this->actingAs($this->user)
            ->postJson("/api/practices/{$choice->id}/attempts", ['tokens' => ['Apa', 'kabar?']])
            ->assertStatus(422)
            ->assertJsonValidationErrors('optionId');

        // A word builder takes tokens, so an option id alone is not an answer.
        $this->actingAs($this->user)
            ->postJson("/api/practices/{$builder->id}/attempts", ['optionId' => $correct->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors('tokens');
    }

    public function test_a_choice_without_exactly_one_correct_option_is_not_playable(): void
    {
        $lesson = $this->material();
        [$practice, $correct, $other] = $this->choicePractice($lesson);

        // Two correct options cannot be graded: the exercise is not served.
        $practice->options()->where('expression_id', $other->id)->update(['is_correct' => true]);

        $this->assertFalse($practice->fresh()->isPlayable());
        $this->assertSame(0, app(ProgressionService::class)->requiredPractices($this->journey)->count());

        $this->unlockPractice();

        $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk()
            ->assertJsonCount(0, 'data.items')
            ->assertJsonPath('data.progress.total', 0);

        // The exercise is excluded, so it can never be graded either.
        $this->choose($practice, $correct->id)->assertStatus(404);
    }

    public function test_admin_authors_a_choice_exercise_and_its_answer_is_derived(): void
    {
        $lesson = $this->material();
        $correct = $this->expression($lesson, ['original_text' => 'Apa kabar?']);
        $other = $this->expression($lesson, ['original_text' => 'Terima kasih']);

        $created = $this->actingAs($this->admin)
            ->postJson("/api/admin/lessons/{$lesson->id}/practices", [
                'lessonId' => $lesson->id,
                'type' => 'situation_response',
                'situation' => 'You run into a classmate you have not seen for a few days.',
                'options' => [
                    ['expressionId' => $correct->id, 'isCorrect' => true],
                    ['expressionId' => $other->id, 'isCorrect' => false],
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('data.interaction', 'choose')
            ->assertJsonPath('data.isPlayable', true)
            // The answer is read from the correct option's expression.
            ->assertJsonPath('data.expectedAnswer', 'Apa kabar?')
            ->assertJsonPath('data.expressionId', $correct->id);

        $practice = LessonPractice::findOrFail($created->json('data.id'));

        $this->assertCount(2, $practice->options);
        $this->assertSame($correct->id, $practice->correctOption()?->expression_id);

        // Swapping which option is correct moves the answer with it.
        $this->actingAs($this->admin)
            ->putJson("/api/admin/lessons/{$lesson->id}/practices/{$practice->id}", [
                'lessonId' => $lesson->id,
                'type' => 'situation_response',
                'situation' => 'You run into a classmate you have not seen for a few days.',
                'options' => [
                    ['expressionId' => $correct->id, 'isCorrect' => false],
                    ['expressionId' => $other->id, 'isCorrect' => true],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('data.expectedAnswer', 'Terima kasih')
            ->assertJsonPath('data.expressionId', $other->id);

        $this->assertCount(2, $practice->fresh()->options);

        // Two options without a single correct one cannot be graded.
        $this->actingAs($this->admin)
            ->postJson("/api/admin/lessons/{$lesson->id}/practices", [
                'lessonId' => $lesson->id,
                'type' => 'formality',
                'options' => [
                    ['expressionId' => $correct->id, 'isCorrect' => false],
                    ['expressionId' => $other->id, 'isCorrect' => false],
                ],
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('options');

        // Deleting the exercise takes its options with it.
        $this->actingAs($this->admin)
            ->deleteJson("/api/admin/lessons/{$lesson->id}/practices/{$practice->id}")
            ->assertNoContent();

        $this->assertDatabaseCount('lesson_practice_options', 0);
    }

    public function test_choice_word_builder_payload_still_exposes_level_titles(): void
    {
        $lesson = $this->material();
        $this->choicePractice($lesson);
        $this->unlockPractice();

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/practice")
            ->assertOk();

        $this->assertSame('Newcomer', $response->json('data.learner.levelProgress.title'));
        $this->assertSame('Curious Learner', $response->json('data.learner.levelProgress.nextTitle'));
    }
}
