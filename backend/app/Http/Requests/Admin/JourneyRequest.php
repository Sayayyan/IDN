<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class JourneyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $difficulties = ['beginner', 'intermediate', 'advanced'];

        return [
            'countryId' => ['required', 'exists:countries,id'],
            'categoryId' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:160'],
            'slug' => ['nullable', 'string', 'max:160', Rule::unique('journeys', 'slug')->ignore($this->route('journey'))],
            'description' => ['nullable', 'string', 'max:2000'],
            'coverImage' => ['nullable', 'string', 'max:255'],
            'difficulty' => ['nullable', Rule::in($difficulties)],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'isPublished' => ['boolean'],
            'xpReward' => ['nullable', 'integer', 'min:0', 'max:100000'],
        ];
    }
}
