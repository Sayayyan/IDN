<?php

namespace App\Http\Controllers\Api;

use App\Models\ComparisonEntry;
use App\Models\ComparisonTopic;
use App\Models\Country;
use App\Models\UserLessonProgress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Validation\Rule;

class CultureComparisonController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $learnedIds = UserLessonProgress::where('user_id', $request->user()->id)
            ->whereNotNull('completed_at')
            ->join('lessons', 'lessons.id', '=', 'user_lesson_progress.lesson_id')
            ->join('journeys', 'journeys.id', '=', 'lessons.journey_id')
            ->where('lessons.is_published', true)
            ->where('journeys.is_published', true)
            ->distinct()->pluck('journeys.country_id');
        $learned = Country::whereIn('id', $learnedIds)->where('is_published', true)
            ->orderBy('sort_order')->orderBy('id')->get();
        $contentCountryIds = ComparisonEntry::where('is_published', true)
            ->whereHas('topic', fn ($query) => $query->where('is_published', true))
            ->distinct()->pluck('country_id');
        $countries = $learned->whereIn('id', $contentCountryIds)->values();
        $ids = $countries->modelKeys();
        $data = $request->validate([
            'locale' => ['sometimes', Rule::in(['en', 'id'])],
            'country_a' => ['nullable', 'required_with:country_b', 'integer', Rule::in($ids), 'different:country_b'],
            'country_b' => ['nullable', 'required_with:country_a', 'integer', Rule::in($ids)],
        ]);
        $reason = $learned->count() < 2 ? 'insufficient_progress' : ($countries->count() < 2 ? 'insufficient_content' : null);
        $a = isset($data['country_a']) ? (int) $data['country_a'] : ($reason === null ? $ids[0] : null);
        $b = isset($data['country_b']) ? (int) $data['country_b'] : ($reason === null ? $ids[1] : null);
        $topics = collect();
        $isId = ($data['locale'] ?? 'en') === 'id';

        if ($reason === null) {
            $topics = ComparisonTopic::where('is_published', true)
                ->whereHas('entries', fn ($query) => $query->where('country_id', $a)->where('is_published', true))
                ->whereHas('entries', fn ($query) => $query->where('country_id', $b)->where('is_published', true))
                ->with(['entries' => fn ($query) => $query->whereIn('country_id', [$a, $b])->where('is_published', true)
                    ->with('relatedLesson.journey')])
                ->orderBy('sort_order')->orderBy('id')->get()
                ->map(fn (ComparisonTopic $topic) => [
                    'id' => $topic->id,
                    'title' => $isId ? ($topic->title_id ?: $topic->title) : $topic->title,
                    'entries' => collect([$a, $b])->map(function (int $countryId) use ($topic, $isId): array {
                        $entry = $topic->entries->firstWhere('country_id', $countryId);

                        return [
                            'countryId' => $countryId,
                            'content' => $isId ? ($entry->content_id ?: $entry->content) : $entry->content,
                            'contextNote' => $isId ? ($entry->context_note_id ?: $entry->context_note) : $entry->context_note,
                            'sourceNote' => $isId
                                ? 'Materi belajar CultureBridge. Latihan ini diadaptasi dari materi terkait. Ini bukan kutipan eksternal atau aturan budaya universal.'
                                : $entry->source_note,
                            'materialUrl' => $entry->materialUrl(),
                        ];
                    })->all(),
                ]);
            if ($topics->isEmpty()) {
                $reason = 'insufficient_content';
            }
        }

        return response()->json(['data' => [
            'eligible' => $reason === null,
            'reason' => $reason,
            'countries' => $countries->map(fn (Country $country) => [
                'id' => $country->id, 'name' => $country->name, 'slug' => $country->slug, 'flagEmoji' => $country->flag_emoji,
            ]),
            'selected' => ['a' => $a, 'b' => $b],
            'topics' => $topics->values(),
        ]]);
    }
}
