<?php

namespace App\Http\Requests\Admin;

use App\Models\Journey;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JourneyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $difficulties = ['beginner', 'intermediate', 'advanced'];

        return [
            'countryId' => ['required', 'exists:countries,id'],
            'categoryId' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:160'],
            'slug' => ['nullable', 'string', 'max:160', Rule::unique('journeys', 'slug')->ignore($this->route('journey'))],
            'description' => ['nullable', 'string', 'max:2000'],
            'coverImage' => ['nullable', 'string', 'max:255'],
            'difficulty' => ['nullable', Rule::in($difficulties)],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'isPublished' => ['boolean'],
            'xpReward' => ['nullable', 'integer', 'min:0', 'max:100000'],
        ];
    }

    /**
     * A published journey must be playable end to end. This prevents an empty
     * shell (or a journey whose only lesson is still a draft) from appearing
     * in the learner catalog and in culture-path denominators.
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if (! $this->boolean('isPublished')) {
                    return;
                }

                $journey = $this->route('journey');

                if (! $journey instanceof Journey || ! $journey->exists) {
                    $validator->errors()->add(
                        'isPublished',
                        'Add learning materials, a simulation, and a quiz before publishing this journey.'
                    );

                    return;
                }

                $hasLesson = $journey->lessons()
                    ->where('is_published', true)
                    ->where('is_required', true)
                    ->where(function ($query): void {
                        $query->where(function ($content): void {
                            $content->whereNotNull('content')->where('content', '<>', '');
                        })->orWhereHas('sections', function ($section): void {
                            $section->whereNotNull('content')->where('content', '<>', '');
                        });
                    })
                    ->exists();

                $hasScenario = $journey->scenarios()
                    ->where('is_published', true)
                    ->whereHas('situations')
                    ->exists();

                $hasQuiz = $journey->quizzes()
                    ->where('is_published', true)
                    ->whereHas('questions')
                    ->exists();

                if (! $hasLesson || ! $hasScenario || ! $hasQuiz) {
                    $validator->errors()->add(
                        'isPublished',
                        'A journey needs at least one published learning material, simulation with a situation, and quiz with a question before it can be published.'
                    );
                }
            },
        ];
    }
}
