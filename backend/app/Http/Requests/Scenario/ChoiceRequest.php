<?php

namespace App\Http\Requests\Scenario;

use Illuminate\Foundation\Http\FormRequest;

class ChoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->route('attempt')->user_id === $this->user()->id;
    }

    public function rules(): array
    {
        return [
            'choice_id' => ['required', 'integer', 'exists:scenario_choices,id'],
            'request_key' => ['nullable', 'string', 'uuid', 'max:64'],
        ];
    }
}
