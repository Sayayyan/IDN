<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ScenarioRequest extends FormRequest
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
            'description' => ['nullable', 'string', 'max:2000'],
            'coverImage' => ['nullable', 'string', 'max:255'],
            'isPublished' => ['boolean'],
            'estimatedDurationMinutes' => ['nullable', 'integer', 'min:1', 'max:65535'],
        ];
    }
}
