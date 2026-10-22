<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ScenarioChoiceRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $scenario = $this->route('scenario');
        $situation = $this->route('situation');
        $choice = $this->route('choice');
        abort_if($situation->scenario_id !== $scenario->id, 404);
        abort_if($choice && $choice->situation_id !== $situation->id, 404);

        $this->merge(['situationId' => $situation->id]);
    }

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
            'nextSituationId' => ['nullable', 'integer', Rule::exists('scenario_situations', 'id')->where('scenario_id', $this->route('scenario')->id)],
            'relatedLessonId' => ['nullable', 'integer', Rule::exists('lessons', 'id')->where('journey_id', $this->route('scenario')->journey_id)],
        ];
    }
}
