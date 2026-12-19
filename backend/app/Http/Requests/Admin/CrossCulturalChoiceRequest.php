<?php

namespace App\Http\Requests\Admin;

use App\Models\CrossCulturalChoice;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CrossCulturalChoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'sortOrder' => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'text' => ['required', 'string'],
            'textId' => ['nullable', 'string'],
            'suitability' => ['required', 'string', Rule::in([
                CrossCulturalChoice::SUITABILITY_HIGHLY,
                CrossCulturalChoice::SUITABILITY_ACCEPTABLE,
                CrossCulturalChoice::SUITABILITY_LESS,
            ])],
            'feedback' => ['required', 'string'],
            'feedbackId' => ['nullable', 'string'],
            'culturalReason' => ['nullable', 'string'],
            'culturalReasonId' => ['nullable', 'string'],
        ];
    }

    public function attributesForModel(): array
    {
        $keys = [
            'sortOrder' => 'sort_order',
            'text' => 'text',
            'textId' => 'text_id',
            'suitability' => 'suitability',
            'feedback' => 'feedback',
            'feedbackId' => 'feedback_id',
            'culturalReason' => 'cultural_reason',
            'culturalReasonId' => 'cultural_reason_id',
        ];

        $result = [];
        foreach ($this->validated() as $key => $value) {
            $result[$keys[$key]] = $value;
        }

        return $result;
    }
}
