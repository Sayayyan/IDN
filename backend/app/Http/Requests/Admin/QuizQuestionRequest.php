<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class QuizQuestionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'quizId' => ['required', 'exists:quizzes,id'],
            'questionText' => ['required', 'string', 'max:1000'],
            'type' => ['nullable', 'string', 'max:40'],
            'audioUrl' => ['nullable', 'string', 'max:255'],
            'order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'options' => ['sometimes', 'array'],
            'options.*.id' => ['nullable', 'integer', 'exists:quiz_options,id'],
            'options.*.optionText' => ['required_with:options', 'string', 'max:500'],
            'options.*.isCorrect' => ['boolean'],
            'options.*.explanation' => ['nullable', 'string', 'max:1000'],
            'options.*.sortOrder' => ['nullable', 'integer', 'min:0', 'max:65535'],
        ];
    }
}
