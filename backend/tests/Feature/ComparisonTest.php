<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\ComparisonEntry;
use App\Models\ComparisonTopic;
use App\Models\Country;
use App\Models\Journey;
use App\Models\Lesson;
use App\Models\User;
use App\Models\UserLessonProgress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ComparisonTest extends TestCase
{
    use RefreshDatabase;

    private function country(string $slug, int $order = 0): Country
    {
        return Country::create(['name' => ucfirst($slug), 'slug' => $slug, 'flag_emoji' => '🌐', 'sort_order' => $order, 'is_published' => true]);
    }

    private function learn(User $user, Country $country, bool $completed = true): Lesson
    {
        $category = Category::firstOrCreate(['slug' => 'test-category'], ['name' => 'Test category']);
        $journey = Journey::create([
            'country_id' => $country->id, 'category_id' => $category->id,
            'title' => 'Journey '.Journey::count(), 'is_published' => true,
        ]);
        $lesson = Lesson::create(['journey_id' => $journey->id, 'title' => 'Material '.Lesson::count(), 'order' => 1, 'is_published' => true]);
        UserLessonProgress::create([
            'user_id' => $user->id, 'lesson_id' => $lesson->id, 'started_at' => now(), 'completed_at' => $completed ? now() : null,
        ]);

        return $lesson;
    }

    private function topic(string $slug = 'greetings', int $order = 0, bool $published = true): ComparisonTopic
    {
        return ComparisonTopic::create(['slug' => $slug, 'title' => ucfirst($slug), 'title_id' => 'Judul '.$slug, 'sort_order' => $order, 'is_published' => $published]);
    }

    private function entry(ComparisonTopic $topic, Country $country, array $attributes = []): ComparisonEntry
    {
        return ComparisonEntry::create(array_merge([
            'topic_id' => $topic->id, 'country_id' => $country->id,
            'content' => 'Curated test content for '.$country->slug,
            'content_id' => 'Konten uji '.$country->slug,
            'context_note' => 'A specific test context, not a universal rule.',
            'source_note' => 'Test fixture source', 'is_published' => true,
        ], $attributes));
    }

    public function test_guests_cannot_access_comparison_or_admin_content(): void
    {
        $this->getJson('/api/culture-comparison')->assertUnauthorized();
        $this->getJson('/api/admin/comparison-topics')->assertUnauthorized();
        $this->getJson('/api/admin/comparison-entries')->assertUnauthorized();
    }

    public function test_started_only_and_multiple_completions_in_one_culture_do_not_unlock_comparison(): void
    {
        $user = User::factory()->create();
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $topic = $this->topic();
        $this->entry($topic, $a);
        $this->entry($topic, $b);
        $this->learn($user, $a);
        $this->learn($user, $a);
        $this->learn($user, $b, false);

        $this->actingAs($user)->getJson('/api/culture-comparison')->assertOk()->assertExactJson(['data' => [
            'eligible' => false, 'reason' => 'insufficient_progress',
            'countries' => [['id' => $a->id, 'name' => 'Alpha', 'slug' => 'alpha', 'flagEmoji' => '🌐']],
            'selected' => ['a' => null, 'b' => null], 'topics' => [],
        ]]);
        $this->assertDatabaseCount('user_lesson_progress', 3);
        $this->assertDatabaseCount('xp_transactions', 0);
    }

    public function test_published_completed_lessons_from_two_arbitrary_cultures_unlock_shared_topics_with_exact_payload(): void
    {
        $user = User::factory()->create();
        $a = $this->country('new-admin-culture', 2);
        $b = $this->country('another-new-culture', 1);
        $lesson = $this->learn($user, $a);
        $this->learn($user, $b);
        $topic = $this->topic();
        $entryA = $this->entry($topic, $a, ['related_lesson_id' => $lesson->id]);
        $entryB = $this->entry($topic, $b);

        $this->actingAs($user)->getJson('/api/culture-comparison')->assertOk()->assertExactJson(['data' => [
            'eligible' => true, 'reason' => null,
            'countries' => [
                ['id' => $b->id, 'name' => 'Another-new-culture', 'slug' => $b->slug, 'flagEmoji' => '🌐'],
                ['id' => $a->id, 'name' => 'New-admin-culture', 'slug' => $a->slug, 'flagEmoji' => '🌐'],
            ],
            'selected' => ['a' => $b->id, 'b' => $a->id],
            'topics' => [[
                'id' => $topic->id, 'title' => 'Greetings',
                'entries' => [
                    ['countryId' => $b->id, 'content' => $entryB->content, 'contextNote' => $entryB->context_note, 'sourceNote' => $entryB->source_note, 'materialUrl' => null],
                    ['countryId' => $a->id, 'content' => $entryA->content, 'contextNote' => $entryA->context_note, 'sourceNote' => $entryA->source_note,
                        'materialUrl' => '/journeys/'.$lesson->journey->slug.'/materials/'.$lesson->slug],
                ],
            ]],
        ]]);
    }

    public function test_unpublished_lessons_journeys_and_countries_do_not_count_as_learned(): void
    {
        $user = User::factory()->create();
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $c = $this->country('gamma');
        $d = $this->country('delta');
        $this->learn($user, $a);
        $this->learn($user, $b)->update(['is_published' => false]);
        $this->learn($user, $c)->journey->update(['is_published' => false]);
        $this->learn($user, $d);
        $d->update(['is_published' => false]);
        $topic = $this->topic();
        foreach ([$a, $b, $c, $d] as $country) {
            $this->entry($topic, $country);
        }

        $this->actingAs($user)->getJson('/api/culture-comparison')->assertOk()
            ->assertJsonPath('data.reason', 'insufficient_progress')
            ->assertJsonCount(1, 'data.countries')->assertJsonPath('data.countries.0.id', $a->id)
            ->assertJsonPath('data.topics', []);
    }

    public function test_only_shared_published_topics_and_entries_are_returned_in_topic_order(): void
    {
        $user = User::factory()->create();
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $unlearned = $this->country('unlearned');
        $this->learn($user, $a);
        $this->learn($user, $b);
        $late = $this->topic('late', 5);
        $early = $this->topic('early', 1);
        $tie = $this->topic('tie', 1);
        $draft = $this->topic('draft', 0, false);
        foreach ([$late, $early, $tie, $draft] as $topic) {
            $this->entry($topic, $a);
            $this->entry($topic, $b);
        }
        $oneSide = $this->topic('one-side');
        $this->entry($oneSide, $a);
        $this->entry($oneSide, $b, ['is_published' => false]);
        $this->entry($early, $unlearned);

        $response = $this->actingAs($user)->getJson('/api/culture-comparison')->assertOk()
            ->assertJsonCount(2, 'data.countries')->assertJsonCount(3, 'data.topics');
        $this->assertSame([$early->id, $tie->id, $late->id], collect($response->json('data.topics'))->pluck('id')->all());
        $this->assertSame([$a->id, $b->id], collect($response->json('data.topics.0.entries'))->pluck('countryId')->all());
    }

    public function test_insufficient_content_including_no_shared_topics_returns_an_empty_state(): void
    {
        $user = User::factory()->create();
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $this->learn($user, $a);
        $this->learn($user, $b);
        $this->actingAs($user)->getJson('/api/culture-comparison')->assertOk()
            ->assertJsonPath('data.eligible', false)->assertJsonPath('data.reason', 'insufficient_content')
            ->assertJsonPath('data.countries', [])->assertJsonPath('data.topics', []);
        $this->entry($this->topic('a-only'), $a);
        $this->entry($this->topic('b-only'), $b);

        $this->getJson('/api/culture-comparison')->assertOk()
            ->assertJsonPath('data.eligible', false)->assertJsonPath('data.reason', 'insufficient_content')
            ->assertJsonCount(2, 'data.countries')->assertJsonPath('data.topics', []);
    }

    public function test_invalid_duplicate_partial_or_unavailable_pairs_and_invalid_locale_return_422(): void
    {
        $user = User::factory()->create();
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $unlearned = $this->country('unlearned');
        $this->learn($user, $a);
        $this->learn($user, $b);
        $topic = $this->topic();
        $this->entry($topic, $a);
        $this->entry($topic, $b);
        $this->entry($topic, $unlearned);
        $this->actingAs($user);

        $this->getJson("/api/culture-comparison?country_a={$a->id}&country_b={$a->id}")->assertUnprocessable()->assertJsonValidationErrors('country_a');
        $this->getJson("/api/culture-comparison?country_a={$a->id}")->assertUnprocessable()->assertJsonValidationErrors('country_b');
        $this->getJson("/api/culture-comparison?country_a={$a->id}&country_b={$unlearned->id}")->assertUnprocessable()->assertJsonValidationErrors('country_b');
        $this->getJson('/api/culture-comparison?country_a=999&country_b=abc')->assertUnprocessable();
        $this->getJson('/api/culture-comparison?locale=fr')->assertUnprocessable()->assertJsonValidationErrors('locale');
    }

    public function test_indonesian_locale_falls_back_per_field_and_explicit_pair_order_is_retained(): void
    {
        $user = User::factory()->create();
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $this->learn($user, $a);
        $this->learn($user, $b);
        $topic = $this->topic();
        $this->entry($topic, $a, ['context_note_id' => 'Konteks uji']);
        $entryB = $this->entry($topic, $b, ['content_id' => null]);

        $this->actingAs($user)->getJson("/api/culture-comparison?locale=id&country_a={$b->id}&country_b={$a->id}")->assertOk()
            ->assertJsonPath('data.selected', ['a' => $b->id, 'b' => $a->id])
            ->assertJsonPath('data.topics.0.title', 'Judul greetings')
            ->assertJsonPath('data.topics.0.entries.0.content', $entryB->content)
            ->assertJsonPath('data.topics.0.entries.0.contextNote', $entryB->context_note)
            ->assertJsonPath('data.topics.0.entries.1.content', 'Konten uji alpha')
            ->assertJsonPath('data.topics.0.entries.1.contextNote', 'Konteks uji');
        $topic->update(['title_id' => null]);
        $this->getJson('/api/culture-comparison?locale=id')->assertOk()->assertJsonPath('data.topics.0.title', 'Greetings');
    }

    public function test_material_links_are_hidden_if_the_source_is_unpublished_or_moves_country(): void
    {
        $user = User::factory()->create();
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $this->learn($user, $a);
        $this->learn($user, $b);
        $source = $this->learn($user, $a);
        $topic = $this->topic();
        $this->entry($topic, $a, ['related_lesson_id' => $source->id]);
        $this->entry($topic, $b);
        $source->update(['is_published' => false]);
        $this->actingAs($user)->getJson('/api/culture-comparison')->assertOk()->assertJsonPath('data.topics.0.entries.0.materialUrl', null);
        $source->update(['is_published' => true]);
        $source->journey->update(['country_id' => $b->id]);

        $this->getJson('/api/culture-comparison')->assertOk()->assertJsonPath('data.topics.0.entries.0.materialUrl', null);
    }

    public function test_admin_can_crud_bilingual_topics_entries_and_filter_entries(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $country = $this->country('arbitrary-culture');
        $lesson = $this->learn(User::factory()->create(), $country);
        $topicBody = ['slug' => 'greetings', 'title' => 'Greetings', 'titleId' => 'Salam', 'sortOrder' => 4, 'isPublished' => true];
        $topicId = $this->postJson('/api/admin/comparison-topics', $topicBody)->assertCreated()->assertJsonPath('data.titleId', 'Salam')->json('data.id');
        $this->getJson("/api/admin/comparison-topics/{$topicId}")->assertOk()->assertJsonPath('data.sortOrder', 4);
        $this->putJson("/api/admin/comparison-topics/{$topicId}", array_merge($topicBody, ['titleId' => 'Sapaan']))->assertOk()->assertJsonPath('data.titleId', 'Sapaan');
        $body = [
            'topicId' => $topicId, 'countryId' => $country->id, 'content' => 'Test context', 'contentId' => 'Konteks uji',
            'contextNote' => 'English note', 'contextNoteId' => 'Catatan', 'sourceNote' => 'Test source',
            'relatedLessonId' => $lesson->id, 'isPublished' => true,
        ];
        $entryId = $this->postJson('/api/admin/comparison-entries', $body)->assertCreated()->assertJsonPath('data.contentId', 'Konteks uji')->json('data.id');
        $this->getJson("/api/admin/comparison-entries/{$entryId}")->assertOk()->assertJsonPath('data.relatedLessonId', $lesson->id);
        $this->getJson("/api/admin/comparison-entries?country_id={$country->id}&topic_id={$topicId}")->assertOk()->assertJsonCount(1, 'data');
        $this->putJson("/api/admin/comparison-entries/{$entryId}", array_merge($body, ['content' => 'Updated', 'isPublished' => false]))->assertOk()->assertJsonPath('data.content', 'Updated');
        $this->assertDatabaseHas('comparison_entries', ['id' => $entryId, 'is_published' => false]);
        $this->deleteJson("/api/admin/comparison-entries/{$entryId}")->assertNoContent();
        $this->assertDatabaseMissing('comparison_entries', ['id' => $entryId]);
        $this->postJson('/api/admin/comparison-entries', $body)->assertCreated();
        $this->deleteJson("/api/admin/comparison-topics/{$topicId}")->assertNoContent();
        $this->assertDatabaseCount('comparison_entries', 0);
        $this->assertDatabaseCount('comparison_topics', 0);
    }

    public function test_admin_validates_uniqueness_lengths_and_same_country_published_source(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']));
        $a = $this->country('alpha');
        $b = $this->country('beta');
        $topic = $this->topic();
        $this->entry($topic, $a);
        $lesson = $this->learn(User::factory()->create(), $a);
        $body = ['topicId' => $topic->id, 'countryId' => $b->id, 'content' => 'Test content', 'relatedLessonId' => $lesson->id];

        $this->postJson('/api/admin/comparison-topics', ['slug' => 'greetings', 'title' => 'Duplicate'])->assertUnprocessable()->assertJsonValidationErrors('slug');
        $this->postJson('/api/admin/comparison-topics', ['slug' => 'bad slug', 'title' => str_repeat('x', 201), 'sortOrder' => -1])->assertUnprocessable()->assertJsonValidationErrors(['slug', 'title', 'sortOrder']);
        $this->postJson('/api/admin/comparison-entries', ['topicId' => $topic->id, 'countryId' => $a->id, 'content' => 'Duplicate'])->assertUnprocessable()->assertJsonValidationErrors('countryId');
        $this->postJson('/api/admin/comparison-entries', $body)->assertUnprocessable()->assertJsonValidationErrors('relatedLessonId');
        $lesson->journey->update(['country_id' => $b->id]);
        $lesson->update(['is_published' => false]);
        $this->postJson('/api/admin/comparison-entries', $body)->assertUnprocessable()->assertJsonValidationErrors('relatedLessonId');
        $lesson->update(['is_published' => true]);
        $lesson->journey->update(['is_published' => false]);
        $this->postJson('/api/admin/comparison-entries', $body)->assertUnprocessable()->assertJsonValidationErrors('relatedLessonId');
        $this->postJson('/api/admin/comparison-entries', ['topicId' => $topic->id, 'countryId' => $b->id, 'content' => str_repeat('x', 20001)])->assertUnprocessable()->assertJsonValidationErrors('content');
        $this->assertDatabaseCount('comparison_entries', 1);
    }

    public function test_learners_cannot_read_or_mutate_admin_comparison_content(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $topic = $this->topic();
        $entry = $this->entry($topic, $this->country('alpha'));
        $this->actingAs($user);

        foreach (['comparison-topics' => $topic->id, 'comparison-entries' => $entry->id] as $resource => $id) {
            $this->getJson('/api/admin/'.$resource)->assertForbidden();
            $this->postJson('/api/admin/'.$resource, [])->assertForbidden();
            $this->putJson('/api/admin/'.$resource.'/'.$id, [])->assertForbidden();
            $this->deleteJson('/api/admin/'.$resource.'/'.$id)->assertForbidden();
        }
        $this->assertModelExists($topic);
        $this->assertModelExists($entry);
    }
}
