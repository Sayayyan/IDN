<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Admin Learning Material CMS: CRUD, sections builder, publish state.
 * Non-admin users must be rejected.
 */
class AdminLearningMaterialTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $user;

    private Journey $journey;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->admin->profile()->create(['onboarding_completed' => true]);

        $this->user = User::factory()->create(['role' => 'user']);
        $this->user->profile()->create(['onboarding_completed' => true]);

        $country = Country::create([
            'name' => 'Japan', 'slug' => 'japan-'.uniqid(), 'flag_emoji' => '🇯🇵',
            'introduction' => 'Intro', 'sort_order' => 1, 'is_published' => true,
        ]);
        $category = Category::create([
            'name' => 'First Meeting', 'slug' => 'fm-'.uniqid(), 'description' => 'D',
        ]);

        $this->journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Meeting New People', 'slug' => 'mnp-'.uniqid(),
            'description' => 'D', 'difficulty' => 'beginner',
            'sort_order' => 1, 'is_published' => true, 'xp_reward' => 100,
        ]);
    }

    public function test_normal_user_cannot_access_admin_material_crud(): void
    {
        $this->actingAs($this->user)
            ->getJson('/api/admin/lessons')
            ->assertForbidden();

        $this->actingAs($this->user)
            ->postJson('/api/admin/lessons', ['journeyId' => $this->journey->id, 'title' => 'X'])
            ->assertForbidden();
    }

    public function test_admin_can_create_and_publish_a_learning_material(): void
    {
        $response = $this->actingAs($this->admin)
            ->postJson('/api/admin/lessons', [
                'journeyId' => $this->journey->id,
                'title' => 'Formalitas dan Hierarki',
                'summary' => 'Ringkasan materi',
                'order' => 2,
                'estimatedMinutes' => 6,
                'isRequired' => true,
                'isPublished' => false,
            ])
            ->assertCreated();

        $materialId = $response->json('data.id');
        $this->assertFalse($response->json('data.isPublished'));
        $this->assertNotNull($response->json('data.slug'));

        // Publish it.
        $this->actingAs($this->admin)
            ->putJson("/api/admin/lessons/{$materialId}", [
                'journeyId' => $this->journey->id,
                'title' => 'Formalitas dan Hierarki',
                'isPublished' => true,
            ])
            ->assertOk()
            ->assertJsonPath('data.isPublished', true);

        // Published material appears through the public API.
        $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/materials")
            ->assertOk()
            ->assertJsonPath('data.progress.requiredMaterialsTotal', 1);
    }

    public function test_admin_can_add_and_reorder_sections(): void
    {
        $material = Lesson::create([
            'journey_id' => $this->journey->id, 'title' => 'M', 'order' => 1,
            'is_published' => true, 'is_required' => true,
        ]);

        $this->actingAs($this->admin)
            ->putJson("/api/admin/lessons/{$material->id}/sections", [
                'sections' => [
                    ['type' => 'text', 'title' => 'Pengantar', 'content' => 'Isi pengantar.'],
                    ['type' => 'culture_note', 'title' => 'Catatan', 'content' => 'Konteks budaya.'],
                    ['type' => 'key_takeaway', 'title' => null, 'content' => 'Poin utama.'],
                ],
            ])
            ->assertOk()
            ->assertJsonCount(3, 'data');

        // Replace-all reorders: the takeaway moves first.
        $this->actingAs($this->admin)
            ->putJson("/api/admin/lessons/{$material->id}/sections", [
                'sections' => [
                    ['type' => 'key_takeaway', 'title' => null, 'content' => 'Poin utama.'],
                    ['type' => 'text', 'title' => 'Pengantar', 'content' => 'Isi pengantar.'],
                ],
            ])
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.type', 'key_takeaway');

        $this->assertSame(2, $material->sections()->count());

        // Invalid section type is rejected.
        $this->actingAs($this->admin)
            ->putJson("/api/admin/lessons/{$material->id}/sections", [
                'sections' => [['type' => 'bogus_type', 'content' => 'x']],
            ])
            ->assertStatus(422);
    }

    public function test_topic_is_validated_and_exposed_to_the_public_index(): void
    {
        $created = $this->actingAs($this->admin)
            ->postJson('/api/admin/lessons', [
                'journeyId' => $this->journey->id,
                'title' => 'School Life in Japan',
                'topic' => 'school',
                'estimatedMinutes' => 7,
                'isRequired' => false,
                'isPublished' => true,
            ])
            ->assertCreated()
            ->assertJsonPath('data.topic', 'school');

        $materialId = $created->json('data.id');

        $this->actingAs($this->admin)
            ->putJson("/api/admin/lessons/{$materialId}", [
                'journeyId' => $this->journey->id,
                'title' => 'School Life in Japan',
                'topic' => 'not-a-topic',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('topic');

        $index = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/materials")
            ->assertOk();

        $this->assertSame('school', $index->json('data.materials.0.topic'));

        // The edit dialog is fed from the admin list, so the list must carry
        // every editable field (otherwise saving would clear it).
        $list = $this->actingAs($this->admin)
            ->getJson('/api/admin/lessons')
            ->assertOk();

        $row = collect($list->json('data'))->firstWhere('id', $materialId);

        $this->assertSame('school', $row['topic']);
        $this->assertTrue($row['isPublished']);
        $this->assertFalse($row['isRequired']);
        $this->assertSame(7, $row['estimatedMinutes']);
    }

    public function test_new_published_content_appears_through_public_api(): void
    {
        $this->actingAs($this->admin)
            ->postJson('/api/admin/lessons', [
                'journeyId' => $this->journey->id,
                'title' => 'Materi Baru',
                'isPublished' => true,
            ])
            ->assertCreated();

        $detail = $this->actingAs($this->user)
            ->getJson("/api/journeys/{$this->journey->slug}/materials")
            ->assertOk();

        $this->assertSame('Materi Baru', $detail->json('data.materials.0.title'));
        $this->assertSame('not_started', $detail->json('data.materials.0.status'));
    }
}
