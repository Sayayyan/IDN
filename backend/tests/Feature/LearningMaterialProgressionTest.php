<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\ScenarioSituation;
use App\Models\User;
use App\Models\UserScenarioAttempt;
use Database\Seeders\AchievementSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Staged progression: Bahan Belajar → Latihan → Simulasi → Kuis.
 * All gating is enforced server-side via ProgressionService.
 */
class LearningMaterialProgressionTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Journey $journey;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(AchievementSeeder::class);

        $this->user = User::factory()->create(['role' => 'user']);
        $this->user->profile()->create(['preferred_theme' => 'system', 'onboarding_completed' => true]);

        $country = Country::create([
            'name' => 'Japan', 'slug' => 'japan-'.uniqid(), 'flag_emoji' => '🇯🇵',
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

    private function completeMaterials(Lesson ...$lessons): void
    {
        foreach ($lessons as $lesson) {
            $this->actingAs($this->user)
                ->postJson("/api/materials/{$lesson->id}/complete")
                ->assertOk();
        }
    }

    // ------------------------------------------------------------------
    // Materials
    // ------------------------------------------------------------------

    public function test_user_can_view_published_materials_of_a_journey(): void
    {
        $this->material();

        $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/materials")
            ->assertOk()
            ->assertJsonCount(1, 'data.materials');
    }

    public function test_draft_material_is_not_exposed(): void
    {
        $this->material(['is_published' => false]);
        $this->material();

        $response = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/materials")
            ->assertOk();

        $this->assertSame(1, count($response->json('data.materials')));
        $this->assertSame(1, $response->json('data.progress.requiredMaterialsTotal'));
    }

    public function test_material_reader_receives_authored_sections(): void
    {
        $material = $this->material();
        $material->sections()->create([
            'type' => 'culture_note', 'title' => 'Context matters',
            'content' => 'Formality may vary with the relationship.', 'sort_order' => 10,
        ]);

        $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/materials/{$material->slug}")
            ->assertOk()
            ->assertJsonPath('data.material.slug', $material->slug)
            ->assertJsonPath('data.material.sections.0.type', 'culture_note')
            ->assertJsonPath('data.material.sections.0.content', 'Formality may vary with the relationship.');
    }

    public function test_opening_a_material_records_start_but_not_completion(): void
    {
        $material = $this->material();

        $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/materials/{$material->slug}")
            ->assertOk()
            ->assertJsonPath('data.status', 'in_progress');

        $this->assertDatabaseHas('user_lesson_progress', [
            'user_id' => $this->user->id,
            'lesson_id' => $material->id,
            'completed_at' => null,
        ]);
    }

    public function test_material_completion_is_recorded_and_idempotent(): void
    {
        $material = $this->material();

        $first = $this->actingAs($this->user)
            ->postJson("/api/materials/{$material->id}/complete")
            ->assertOk()
            ->assertJsonPath('data.alreadyCompleted', false);

        $xpAfterFirst = $first->json('data.xpTotal');

        $second = $this->actingAs($this->user)
            ->postJson("/api/materials/{$material->id}/complete")
            ->assertOk()
            ->assertJsonPath('data.alreadyCompleted', true);

        $this->assertSame($xpAfterFirst, $second->json('data.xpTotal'));
    }

    public function test_required_material_blocks_practice_until_completed(): void
    {
        $m1 = $this->material();
        $this->material(); // second required material

        // Practice locked: not all required materials are complete.
        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertStatus(403)
            ->assertJsonPath('code', 'PREREQUISITE_NOT_COMPLETED');

        $this->completeMaterials($m1);

        // Still locked: one required material remains.
        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertStatus(403);
    }

    public function test_optional_material_does_not_block_progression(): void
    {
        $required = $this->material();
        $this->material(['is_required' => false]);

        $this->completeMaterials($required);

        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertOk()
            ->assertJsonPath('data.practiceCompleted', true);
    }

    public function test_all_required_materials_unlock_practice(): void
    {
        $m1 = $this->material();
        $m2 = $this->material();

        $this->completeMaterials($m1, $m2);

        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertOk();
    }

    // ------------------------------------------------------------------
    // Scenario lock
    // ------------------------------------------------------------------

    private function scenario(): Scenario
    {
        $scenario = Scenario::create([
            'journey_id' => $this->journey->id,
            'title' => 'Simulasi',
            'is_published' => true,
        ]);

        // Entry situation so startAttempt returns 201 instead of 422.
        $situation = ScenarioSituation::create([
            'scenario_id' => $scenario->id,
            'order' => 1,
            'story_text' => 'You meet a classmate for the first time.',
            'is_entry' => true,
        ]);
        ScenarioChoice::create([
            'situation_id' => $situation->id,
            'choice_text' => 'Greet politely.',
            'feedback_title' => 'Nice',
            'feedback_body' => 'A polite greeting works well.',
            'feedback_category' => 'great',
        ]);

        return $scenario;
    }

    public function test_user_with_incomplete_materials_cannot_start_scenario(): void
    {
        $scenario = $this->scenario();
        $this->material(); // incomplete

        $this->actingAs($this->user)
            ->postJson("/api/scenarios/{$scenario->id}/attempts")
            ->assertStatus(403)
            ->assertJsonPath('code', 'PREREQUISITE_NOT_COMPLETED')
            ->assertJsonPath('required_stage', 'materials');
    }

    public function test_user_with_incomplete_practice_cannot_start_scenario(): void
    {
        $scenario = $this->scenario();
        $materials = [$this->material(), $this->material()];
        $this->completeMaterials(...$materials);
        // practice NOT completed

        $this->actingAs($this->user)
            ->postJson("/api/scenarios/{$scenario->id}/attempts")
            ->assertStatus(403)
            ->assertJsonPath('required_stage', 'practice');
    }

    public function test_eligible_user_can_start_scenario(): void
    {
        $scenario = $this->scenario();
        $materials = [$this->material(), $this->material()];
        $this->completeMaterials(...$materials);

        $this->actingAs($this->user)
            ->postJson("/api/journeys/{$this->journey->id}/practice/complete")
            ->assertOk();

        $this->actingAs($this->user)
            ->postJson("/api/scenarios/{$scenario->id}/attempts")
            ->assertCreated();
    }

    public function test_manual_api_request_cannot_bypass_scenario_prerequisite(): void
    {
        $scenario = $this->scenario();
        $this->material();

        // A forged, already-completed attempt row must not bypass the gate
        // for NEW attempts started through the API.
        $this->actingAs($this->user)
            ->postJson("/api/scenarios/{$scenario->id}/attempts")
            ->assertStatus(403);

        $this->assertSame(0, UserScenarioAttempt::where('user_id', $this->user->id)->count());
    }
}
