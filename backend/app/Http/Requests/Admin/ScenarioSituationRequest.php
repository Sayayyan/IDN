<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ScenarioSituationRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $scenario = $this->route('scenario');
        $situation = $this->route('situation');
        abort_if($situation && $situation->scenario_id !== $scenario->id, 404);

        $this->merge(['scenarioId' => $scenario->id]);
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'scenarioId' => ['required', 'exists:scenarios,id'],
            'order' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'storyText' => ['required', 'string', 'max:2000'],
            'characterName' => ['nullable', 'string', 'max:120'],
            'characterAvatar' => ['nullable', 'string', 'max:255'],
            'illustrationUrl' => ['nullable', 'string', 'max:255'],
            'isEntry' => ['boolean'],
        ];
    }
}
