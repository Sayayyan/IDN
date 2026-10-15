<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OnboardingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'displayName' => ['nullable', 'string', 'max:80'],
            'originCountryId' => ['nullable', 'exists:countries,id'],
            'learningGoal' => ['nullable', Rule::in(['study', 'travel', 'friends', 'cultural_exploration'])],
            'preferredTheme' => ['nullable', Rule::in(['light', 'dark', 'system'])],
            'cultureInterestIds' => ['nullable', 'array'],
            'cultureInterestIds.*' => ['exists:countries,id'],
        ];
    }
}
