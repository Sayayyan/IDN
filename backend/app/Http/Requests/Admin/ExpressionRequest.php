<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ExpressionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'lessonId' => ['required', 'exists:lessons,id'],
            'originalText' => ['required', 'string', 'max:255'],
            'transliteration' => ['nullable', 'string', 'max:255'],
            'translation' => ['required', 'string', 'max:255'],
            'audioUrl' => ['nullable', 'string', 'max:255'],
            'usageExplanation' => ['nullable', 'string', 'max:1000'],
            'formality' => ['nullable', Rule::in(['formal', 'neutral', 'informal', 'casual'])],
            'exampleSituation' => ['nullable', 'string', 'max:500'],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:65535'],
        ];
    }
}
