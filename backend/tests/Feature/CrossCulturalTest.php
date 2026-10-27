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
use PHPUnit\Framework\Attributes\TestWith;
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

    #[TestWith(['en', 'Two Cultures', 'A cross-cultural story.', 'EN'])]
    #[TestWith(['id', 'Dua Budaya', 'Cerita lintas budaya.', 'ID'])]
    public function test_show_and_complete_localize_each_field_with_null_and_empty_fallbacks(string $locale, string $title, string $description, string $language): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));
        $this->completeJourney($this->journey($a, 1));
        $this->completeJourney($this->journey($b, 1));

        $situationFields = [
            'title' => 'title', 'situation' => 'situation',
            'culture_a_context' => 'cultureAContext', 'culture_b_context' => 'cultureBContext', 'note' => 'note',
        ];
        $choiceFields = ['text' => 'text', 'feedback' => 'feedback', 'cultural_reason' => 'culturalReason'];
        $translations = [
            'title' => ['ID title 0', null, ''],
            'situation' => [null, '', 'ID situation 2'],
            'cultureAContext' => ['', 'ID cultureAContext 1', null],
            'cultureBContext' => ['ID cultureBContext 0', null, ''],
            'note' => [null, '', 'ID note 2'],
            'text' => ['ID text 0', null, ''],
            'feedback' => [null, '', 'ID feedback 2'],
            'culturalReason' => ['', 'ID culturalReason 1', null],
        ];
        $expected = [
            'title' => [$language.' title 0', 'EN title 1', 'EN title 2'],
            'situation' => ['EN situation 0', 'EN situation 1', $language.' situation 2'],
            'cultureAContext' => ['EN cultureAContext 0', $language.' cultureAContext 1', 'EN cultureAContext 2'],
            'cultureBContext' => [$language.' cultureBContext 0', 'EN cultureBContext 1', 'EN cultureBContext 2'],
            'note' => ['EN note 0', 'EN note 1', $language.' note 2'],
            'text' => [$language.' text 0', 'EN text 1', 'EN text 2'],
            'feedback' => ['EN feedback 0', 'EN feedback 1', $language.' feedback 2'],
            'culturalReason' => ['EN culturalReason 0', $language.' culturalReason 1', 'EN culturalReason 2'],
        ];
        $situations = $challenge->situations()->with('choices')->orderBy('order')->get();
        foreach ($situations as $index => $situation) {
            $attributes = [];
            foreach ($situationFields as $column => $key) {
                $attributes[$column] = "EN {$key} {$index}";
                $attributes[$column.'_id'] = $translations[$key][$index];
            }
            $situation->update($attributes);
            foreach ($situation->choices as $choice) {
                $attributes = [];
                foreach ($choiceFields as $column => $key) {
                    $attributes[$column] = "EN {$key} {$index}";
                    $attributes[$column.'_id'] = $translations[$key][$index];
                }
                $choice->update($attributes);
            }
        }
        $answers = [
            $situations[0]->choices[0]->id,
            $situations[1]->choices[1]->id,
            $situations[2]->choices[0]->id,
        ];

        $show = $this->actingAs($this->user)->getJson('/api/cross-cultural/alpha-beta?locale='.$locale)
            ->assertOk()
            ->assertJsonPath('data.title', $title)
            ->assertJsonPath('data.description', $description);
        $result = $this->postJson('/api/cross-cultural/alpha-beta/complete?locale='.$locale, ['answers' => $answers])
            ->assertOk()
            ->assertJsonPath('data.title', $title)
            ->assertJsonPath('data.mastered', [$language.' title 0', 'EN title 2'])
            ->assertJsonPath('data.revisit', ['EN title 1'])
            ->assertJsonPath('data.xpAwarded', 150);

        foreach ([0, 1, 2] as $index) {
            foreach ($situationFields as $key) {
                $show->assertJsonPath("data.situations.{$index}.{$key}", $expected[$key][$index]);
            }
            foreach (['title', 'cultureAContext', 'cultureBContext', 'note'] as $key) {
                $result->assertJsonPath("data.situations.{$index}.{$key}", $expected[$key][$index]);
            }
            foreach ($choiceFields as $key) {
                $show->assertJsonPath("data.situations.{$index}.choices.0.{$key}", $expected[$key][$index]);
            }
            foreach (['choiceText' => 'text', 'feedback' => 'feedback', 'culturalReason' => 'culturalReason'] as $key => $source) {
                $result->assertJsonPath("data.situations.{$index}.{$key}", $expected[$source][$index]);
            }
            $show->assertJsonPath("data.situations.{$index}.relatedTopic", 'greetings')
                ->assertJsonPath("data.situations.{$index}.learningObjective", 'Objective '.($index + 1));
            $result->assertJsonPath("data.situations.{$index}.relatedTopic", 'greetings');
        }
        $this->assertDatabaseCount('cross_cultural_completions', 1);
    }

    #[TestWith([null])]
    #[TestWith([''])]
    public function test_challenge_title_and_description_fall_back_independently(?string $missingTranslation): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));
        $this->completeJourney($this->journey($a, 1));
        $this->completeJourney($this->journey($b, 1));
        $challenge->update(['title_id' => $missingTranslation]);

        $this->actingAs($this->user)->getJson('/api/cross-cultural/alpha-beta?locale=id')->assertOk()
            ->assertJsonPath('data.title', 'Two Cultures')
            ->assertJsonPath('data.description', 'Cerita lintas budaya.');
        $this->postJson('/api/cross-cultural/alpha-beta/complete?locale=id', ['answers' => $this->answers($challenge)])
            ->assertOk()->assertJsonPath('data.title', 'Two Cultures');

        $challenge->update(['title_id' => 'Dua Budaya', 'description_id' => $missingTranslation]);
        $this->getJson('/api/cross-cultural/alpha-beta?locale=id')->assertOk()
            ->assertJsonPath('data.title', 'Dua Budaya')
            ->assertJsonPath('data.description', 'A cross-cultural story.');
    }

    #[TestWith(['en', 'Situation 1', 'Situation 2'])]
    #[TestWith(['id', 'Situasi 1', 'Situasi 2'])]
    public function test_result_groups_use_localized_numbered_labels_when_titles_are_empty(string $locale, string $mastered, string $revisit): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));
        $this->completeJourney($this->journey($a, 1));
        $this->completeJourney($this->journey($b, 1));
        $situations = $challenge->situations()->with('choices')->orderBy('order')->get();
        $situations[0]->update(['title' => '', 'title_id' => null]);
        $situations[1]->update(['title' => '', 'title_id' => '']);

        $this->actingAs($this->user)->postJson('/api/cross-cultural/alpha-beta/complete?locale='.$locale, [
            'answers' => [$situations[0]->choices[0]->id, $situations[1]->choices[1]->id, $situations[2]->choices[0]->id],
        ])->assertOk()
            ->assertJsonPath('data.mastered', [$mastered, 'Situation 3'])
            ->assertJsonPath('data.revisit', [$revisit]);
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
        $this->freezeTime();
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $a->update(['flag_emoji' => '🇮🇩']);
        $b->update(['flag_emoji' => '🇯🇵']);
        $pair = [
            'countryA' => ['id' => $a->id, 'name' => 'Alpha', 'slug' => $a->slug, 'flagEmoji' => '🇮🇩'],
            'countryB' => ['id' => $b->id, 'name' => 'Beta', 'slug' => $b->slug, 'flagEmoji' => '🇯🇵'],
        ];
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));

        $this->completeJourney($this->journey($a, 1));
        $this->actingAs($this->user)->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.crossCultural.stamps', [])
            ->assertJsonPath('data.crossCultural.available', []);

        $this->completeJourney($this->journey($b, 1));

        $passport = $this->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.crossCultural.available.0.id', $challenge->id)
            ->assertJsonPath('data.crossCultural.available.0.slug', 'alpha-beta')
            ->assertJsonPath('data.crossCultural.available.0.title', 'Two Cultures')
            ->assertJsonPath('data.crossCultural.available.0.titleId', 'Dua Budaya')
            ->assertJsonPath('data.crossCultural.stamps', [])
            ->assertJsonPath('data.crossCultural.nodes', array_values($pair));
        $catalogue = $this->getJson('/api/cross-cultural?locale=id')->assertOk()
            ->assertJsonPath('data.challenges.0.title', 'Dua Budaya')
            ->assertJsonPath('data.challenges.0.titleId', 'Dua Budaya');
        $show = $this->getJson('/api/cross-cultural/alpha-beta')->assertOk();
        foreach ($pair as $key => $country) {
            $passport->assertJsonPath('data.crossCultural.available.0.'.$key, $country);
            $catalogue->assertJsonPath('data.challenges.0.'.$key, $country);
            $show->assertJsonPath('data.'.$key, $country);
        }

        $result = $this->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $this->answers($challenge)])
            ->assertOk();
        foreach ($pair as $key => $country) {
            $result->assertJsonPath('data.'.$key, $country);
        }
        $stamped = $this->getJson('/api/me/passport?locale=id')->assertOk()
            ->assertJsonCount(1, 'data.crossCultural.stamps')
            ->assertJsonPath('data.crossCultural.available', [])
            ->assertJsonPath('data.crossCultural.stamps.0.id', $challenge->id)
            ->assertJsonPath('data.crossCultural.stamps.0.slug', 'alpha-beta')
            ->assertJsonPath('data.crossCultural.stamps.0.title', 'Two Cultures')
            ->assertJsonPath('data.crossCultural.stamps.0.titleId', 'Dua Budaya');
        foreach ($pair as $key => $country) {
            $stamped->assertJsonPath('data.crossCultural.stamps.0.'.$key, $country);
        }

        $this->travel(1)->day();
        $this->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $this->answers($challenge)])
            ->assertOk()->assertJsonPath('data.xpAwarded', 0);
        $this->getJson('/api/me/passport')->assertOk()
            ->assertJsonPath('data.crossCultural', $stamped->json('data.crossCultural'));
        $this->getJson('/api/cross-cultural')->assertOk()
            ->assertJsonPath('data.challenges.0.status', 'completed');
        $this->assertDatabaseCount('cross_cultural_completions', 1);
    }

    public function test_completion_and_replay_leave_core_learning_summaries_and_journeys_unchanged(): void
    {
        $a = $this->country('Alpha');
        $b = $this->country('Beta');
        $challenge = $this->publish($this->challenge($a, $b, 'alpha-beta'));
        $journeys = [$this->journey($a, 1), $this->journey($b, 1)];
        foreach ($journeys as $journey) {
            $this->completeJourney($journey);
        }
        $this->actingAs($this->user);
        $passport = $this->getJson('/api/me/passport')->assertOk()->json('data');
        $progress = $this->getJson('/api/me/progress')->assertOk()->json('data');
        $journeyProgress = [];
        foreach ($journeys as $journey) {
            $journeyProgress[$journey->id] = $this->getJson('/api/me/progress/journeys/'.$journey->id)
                ->assertOk()->json('data');
        }
        $storedProgress = DB::table('user_journey_progress')->orderBy('id')->get()
            ->map(fn ($row): array => (array) $row)->all();

        foreach ([150, 0] as $xpAwarded) {
            $this->postJson('/api/cross-cultural/alpha-beta/complete', ['answers' => $this->answers($challenge)])
                ->assertOk()->assertJsonPath('data.xpAwarded', $xpAwarded);

            $this->getJson('/api/me/passport')->assertOk()
                ->assertJsonPath('data.countries', $passport['countries'])
                ->assertJsonPath('data.summary', array_replace($passport['summary'], ['totalXp' => $passport['summary']['totalXp'] + 150]));
            $after = $this->getJson('/api/me/progress')->assertOk()->json('data');
            foreach (['culturesExplored', 'journeysCompleted', 'journeysInProgress', 'lessonsCompleted'] as $key) {
                $this->assertSame($progress['summary'][$key], $after['summary'][$key]);
            }
            $this->assertSame($progress['journeys'], $after['journeys']);
            foreach ($journeys as $journey) {
                $this->getJson('/api/me/progress/journeys/'.$journey->id)->assertOk()
                    ->assertJsonPath('data', $journeyProgress[$journey->id]);
            }
            $this->assertSame($storedProgress, DB::table('user_journey_progress')->orderBy('id')->get()
                ->map(fn ($row): array => (array) $row)->all());
        }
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
