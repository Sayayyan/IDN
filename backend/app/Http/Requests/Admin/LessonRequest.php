<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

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
            'order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'content' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
