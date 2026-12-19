<?php

namespace App\Http\Requests\Admin;

use App\Models\LessonPractice;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Admin-authored Practice ("Latihan") exercise.
 *
 * The interaction is implied by the type and the authored data:
 * `translation` is a word builder and needs an expected answer (or tokens);
 * `situation_response` / `formality` become choices when answer options are
 * provided, and the expected answer is then derived from the correct option
 * instead of being typed twice.
 */
class LessonPracticeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'lessonId' => ['required', 'exists:lessons,id'],
            'expressionId' => ['nullable', 'exists:expressions,id'],
            'type' => ['required', Rule::in(LessonPractice::TYPES)],
            'situation' => ['nullable', 'string', 'max:1000'],
            'prompt' => ['nullable', 'string', 'max:1000'],
            'sourceText' => ['nullable', 'string', 'max:500'],
            'expectedAnswer' => ['nullable', 'string', 'max:500'],
            'tokens' => ['nullable', 'array', 'max:24'],
            'tokens.*' => ['string', 'max:120'],
            'options' => ['nullable', 'array', 'max:6'],
            'options.*.expressionId' => ['required', 'integer', 'exists:expressions,id'],
            'options.*.isCorrect' => ['sometimes', 'boolean'],
            'feedbackCorrect' => ['nullable', 'string', 'max:2000'],
            'feedbackRetry' => ['nullable', 'string', 'max:2000'],
            'cultureNote' => ['nullable', 'string', 'max:2000'],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'isRequired' => ['boolean'],
            'isPublished' => ['boolean'],
        ];
    }

    /**
     * Cross-field rules: an exercise must be answerable. A choice needs at
     * least two options and exactly one correct answer; a word builder needs
     * an expected answer.
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $options = $this->input('options');
                $hasOptions = is_array($options) && count($options) >= 2;

                if ($hasOptions) {
                    $correct = collect($options)
                        ->filter(fn ($option) => is_array($option) && filter_var($option['isCorrect'] ?? false, FILTER_VALIDATE_BOOLEAN))
                        ->count();

                    if ($correct !== 1) {
                        $validator->errors()->add(
                            'options',
                            'A choice exercise needs exactly one correct option.'
                        );
                    }

                    return;
                }

                if (is_array($options) && count($options) === 1) {
                    $validator->errors()->add('options', 'A choice exercise needs at least two options.');

                    return;
                }

                if (trim((string) $this->input('expectedAnswer', '')) === '') {
                    $validator->errors()->add(
                        'expectedAnswer',
                        'A word builder exercise needs an expected answer.'
                    );
                }
            },
        ];
    }
}
