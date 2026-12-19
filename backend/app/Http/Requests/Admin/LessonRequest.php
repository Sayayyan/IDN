<?php

namespace App\Http\Requests\Admin;

use App\Models\Lesson;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LessonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'journeyId' => ['required', 'exists:journeys,id'],
            'title' => ['required', 'string', 'max:160'],
            'slug' => ['nullable', 'string', 'max:160', Rule::unique('lessons', 'slug')->ignore($this->route('lesson'))],
            'order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'topic' => ['nullable', Rule::in(Lesson::TOPICS)],
            'content' => ['nullable', 'string', 'max:5000'],
            'summary' => ['nullable', 'string', 'max:500'],
            'estimatedMinutes' => ['nullable', 'integer', 'min:1', 'max:600'],
            'isRequired' => ['nullable', 'boolean'],
            'isPublished' => ['nullable', 'boolean'],
        ];
    }
}
