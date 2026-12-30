<?php

namespace App\Http\Requests\Admin;

use App\Models\CrossCulturalChallenge;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CrossCulturalChallengeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'slug' => ['required', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('cross_cultural_challenges', 'slug')->ignore($this->route('challenge'))],
            'title' => ['required', 'string', 'max:200'],
            'titleId' => ['nullable', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'descriptionId' => ['nullable', 'string'],
            'countryA' => ['required', 'integer', 'exists:countries,id'],
            'countryB' => ['required', 'integer', 'exists:countries,id', 'different:countryA'],
            'category' => ['sometimes', 'string', Rule::in(CrossCulturalChallenge::CATEGORIES)],
            'difficulty' => ['sometimes', 'string', Rule::in(CrossCulturalChallenge::DIFFICULTIES)],
            'estimatedMinutes' => ['sometimes', 'integer', 'min:1', 'max:120'],
            'sortOrder' => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'isPublished' => ['sometimes', 'boolean'],
        ];
    }

    public function attributesForModel(): array
    {
        $keys = [
            'slug' => 'slug',
            'title' => 'title',
            'titleId' => 'title_id',
            'description' => 'description',
            'descriptionId' => 'description_id',
            'countryA' => 'country_a_id',
            'countryB' => 'country_b_id',
            'category' => 'category',
            'difficulty' => 'difficulty',
            'estimatedMinutes' => 'estimated_minutes',
            'sortOrder' => 'sort_order',
            'isPublished' => 'is_published',
        ];

        $result = [];
        foreach ($this->validated() as $key => $value) {
            $result[$keys[$key]] = $value;
        }

        return $result;
    }
}
