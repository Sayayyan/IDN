<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ScenarioChoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'situationId' => ['required', 'exists:scenario_situations,id'],
            'choiceText' => ['required', 'string', 'max:500'],
            'feedbackTitle' => ['required', 'string', 'max:160'],
            'feedbackBody' => ['required', 'string', 'max:2000'],
            'feedbackCategory' => ['nullable', Rule::in(['great', 'good', 'could_be_better'])],
            'communicationImpact' => ['nullable', 'integer', 'min:-100', 'max:100'],
            'respectImpact' => ['nullable', 'integer', 'min:-100', 'max:100'],
            'adaptabilityImpact' => ['nullable', 'integer', 'min:-100', 'max:100'],
            'culturalKnowledgeImpact' => ['nullable', 'integer', 'min:-100', 'max:100'],
            'nextSituationId' => ['nullable', 'exists:scenario_situations,id'],
        ];
    }
}
