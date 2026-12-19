<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class QuizRequest extends FormRequest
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
            'description' => ['nullable', 'string', 'max:1000'],
            'xpReward' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'passThreshold' => ['nullable', 'integer', 'min:1', 'max:100'],
            'isPublished' => ['boolean'],
        ];
    }
}
