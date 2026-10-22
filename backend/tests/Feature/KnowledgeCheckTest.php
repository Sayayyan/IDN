<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\LessonSection;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KnowledgeCheckTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Lesson $material;

    private LessonSection $section;

    private function metadata(): array
    {
        return [
            'options' => [['id' => 'a', 'text' => 'Greet politely'], ['id' => 'b', 'text' => 'Walk away']],
            'correctOptionId' => 'a', 'explanation' => 'A polite greeting acknowledges the other person.',
        ];
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create(['role' => 'user']);
        $country = Country::create(['name' => 'Japan', 'slug' => 'japan', 'flag_emoji' => '🇯🇵', 'introduction' => 'Intro', 'is_published' => true]);
        $category = Category::create(['name' => 'Greetings', 'slug' => 'greetings', 'description' => 'D']);
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Greetings', 'slug' => 'greetings', 'description' => 'D', 'difficulty' => 'beginner', 'is_published' => true,
        ]);
        $this->material = Lesson::create(['journey_id' => $journey->id, 'title' => 'Material', 'slug' => 'material', 'order' => 1, 'is_published' => true]);
        $this->section = $this->material->sections()->create([
            'type' => 'knowledge_check', 'title' => null, 'content' => 'How do you greet someone?',
            'metadata' => $this->metadata(), 'sort_order' => 10,
        ]);
    }

    private function url(?Lesson $material = null): string
    {
        return '/api/materials/'.($material ?? $this->material)->id.'/checks/'.$this->section->id;
    }

    public function test_public_material_resource_hides_answer_and_explanation_even_for_admin_account(): void
    {
        $this->actingAs($this->user)->getJson('/api/journeys/greetings/materials/material')->assertOk()
            ->assertJsonPath('data.material.sections.0.metadata', ['options' => $this->metadata()['options']])
            ->assertJsonMissingPath('data.material.sections.0.metadata.correctOptionId')
            ->assertJsonMissingPath('data.material.sections.0.metadata.explanation');
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->getJson('/api/journeys/greetings/materials/material')->assertOk()
            ->assertJsonMissingPath('data.material.sections.0.metadata.correctOptionId')
            ->assertJsonMissingPath('data.material.sections.0.metadata.explanation');
    }

    public function test_admin_full_metadata_round_trip_preserves_other_section_metadata(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $sections = [
            ['type' => 'text', 'content' => 'Intro', 'metadata' => ['source' => 'editor', 'nested' => ['keep' => true]]],
            ['type' => 'knowledge_check', 'title' => 'Quick check', 'content' => 'What should you do?', 'metadata' => $this->metadata()],
        ];
        $this->actingAs($admin)->putJson('/api/admin/lessons/'.$this->material->id.'/sections', ['sections' => $sections])
            ->assertOk()->assertJsonPath('data.1.metadata', $this->metadata())
            ->assertJsonPath('data.0.metadata', $sections[0]['metadata']);
        $this->getJson('/api/admin/lessons/'.$this->material->id)->assertOk()
            ->assertJsonPath('data.sections.1.metadata', $this->metadata());
        $this->assertSame($this->metadata(), $this->material->sections()->where('type', 'knowledge_check')->first()->metadata);
    }

    public function test_invalid_check_metadata_is_rejected_before_replacing_existing_sections(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $valid = ['type' => 'knowledge_check', 'content' => 'Question', 'metadata' => $this->metadata()];
        $invalid = [
            array_replace_recursive($valid, ['metadata' => ['correctOptionId' => 'z']]),
            array_replace($valid, ['metadata' => null]),
            array_replace($valid, ['content' => '']),
            array_replace_recursive($valid, ['metadata' => ['explanation' => '']]),
            array_replace_recursive($valid, ['metadata' => ['options' => [['id' => 'a', 'text' => '']]]]),
            array_replace_recursive($valid, ['metadata' => ['options' => [['id' => 'a', 'text' => 'Yes', 'isCorrect' => true]]]]),
            array_replace_recursive($valid, ['metadata' => ['options' => [['id' => 'a', 'text' => 'Yes'], ['id' => 'a', 'text' => 'No']]]]),
            array_replace($valid, ['metadata' => ['options' => [['id' => 'a', 'text' => 'Yes']], 'correctOptionId' => 'a', 'explanation' => 'Why']]),
            array_replace($valid, ['metadata' => ['options' => 'invalid', 'correctOptionId' => 'a', 'explanation' => 'Why']]),
            array_replace($valid, ['metadata' => ['options' => ['bad', 'data'], 'correctOptionId' => 'a', 'explanation' => 'Why']]),
            array_replace($valid, ['metadata' => ['options' => array_map(fn ($id) => ['id' => $id, 'text' => 'Choice'], ['a', 'b', 'c', 'd', 'e']), 'correctOptionId' => 'a', 'explanation' => 'Why']]),
        ];
        foreach ($invalid as $section) {
            $this->actingAs($admin)->putJson('/api/admin/lessons/'.$this->material->id.'/sections', ['sections' => [$section]])->assertUnprocessable();
            $this->assertDatabaseHas('lesson_sections', ['id' => $this->section->id, 'type' => 'knowledge_check']);
        }
    }

    public function test_authenticated_unlimited_retries_are_judged_without_xp_history_or_completion(): void
    {
        $this->postJson($this->url(), ['selectedOptionId' => 'a'])->assertUnauthorized();
        $this->actingAs($this->user)->postJson($this->url(), ['selectedOptionId' => 'b'])->assertOk()
            ->assertExactJson(['correct' => false, 'explanation' => $this->metadata()['explanation']]);
        for ($i = 0; $i < 5; $i++) {
            $this->postJson($this->url(), ['selectedOptionId' => 'a'])->assertOk()
                ->assertExactJson(['correct' => true, 'explanation' => $this->metadata()['explanation']]);
        }
        $this->assertDatabaseCount('xp_transactions', 0);
        $this->assertDatabaseCount('user_lesson_progress', 0);
        $this->assertDatabaseCount('user_journey_progress', 0);
        $this->assertDatabaseCount('quiz_attempts', 0);
        $this->assertSame(0, $this->user->fresh()->xp_total);
    }

    public function test_invalid_choice_and_cross_lesson_and_wrong_type_are_rejected(): void
    {
        $this->actingAs($this->user)->postJson($this->url(), ['selectedOptionId' => 'z'])->assertUnprocessable();
        $this->postJson($this->url(), [])->assertUnprocessable();
        $other = $this->material->replicate();
        $other->slug = 'other';
        $other->save();
        $this->postJson($this->url($other), ['selectedOptionId' => 'a'])->assertNotFound();
        $this->section->update(['type' => 'text']);
        $this->postJson($this->url(), ['selectedOptionId' => 'a'])->assertNotFound();
        $this->putJson('/api/admin/lessons/'.$this->material->id.'/sections', ['sections' => []])->assertForbidden();
    }

    public function test_unpublished_material_journey_and_country_are_hidden(): void
    {
        $this->actingAs($this->user);
        foreach ([$this->material, $this->material->journey, $this->material->journey->country] as $model) {
            $model->update(['is_published' => false]);
            $this->postJson($this->url(), ['selectedOptionId' => 'a'])->assertNotFound();
            $model->update(['is_published' => true]);
        }
    }
}
