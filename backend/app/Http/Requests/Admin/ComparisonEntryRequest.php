<?php

namespace App\Http\Requests\Admin;

use App\Models\Lesson;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class ComparisonEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'topicId' => ['required', 'integer', 'exists:comparison_topics,id'],
            'countryId' => ['required', 'integer', 'exists:countries,id', Rule::unique('comparison_entries', 'country_id')
                ->where('topic_id', $this->input('topicId'))->ignore($this->route('comparison_entry'))],
            'content' => ['required', 'string', 'max:20000'],
            'contentId' => ['nullable', 'string', 'max:20000'],
            'contextNote' => ['nullable', 'string', 'max:5000'],
            'contextNoteId' => ['nullable', 'string', 'max:5000'],
            'sourceNote' => ['nullable', 'string', 'max:2000'],
            'relatedLessonId' => ['nullable', 'integer', 'exists:lessons,id'],
            'isPublished' => ['sometimes', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty() || ! $this->filled('relatedLessonId')) {
                return;
            }
            $valid = Lesson::whereKey($this->integer('relatedLessonId'))->where('is_published', true)
                ->whereHas('journey', fn ($query) => $query->where('country_id', $this->integer('countryId'))->where('is_published', true))
                ->exists();
            if (! $valid) {
                $validator->errors()->add('relatedLessonId', 'Choose a published material in a published journey belonging to this country.');
            }
        }];
    }

    public function attributesForModel(): array
    {
        $keys = [
            'topicId' => 'topic_id', 'countryId' => 'country_id', 'content' => 'content', 'contentId' => 'content_id',
            'contextNote' => 'context_note', 'contextNoteId' => 'context_note_id', 'sourceNote' => 'source_note',
            'relatedLessonId' => 'related_lesson_id', 'isPublished' => 'is_published',
        ];
        $result = [];
        foreach ($this->validated() as $key => $value) {
            $result[$keys[$key]] = $value;
        }

        return $result;
    }
}
