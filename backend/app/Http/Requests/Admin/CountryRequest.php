<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CountryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:120', Rule::unique('countries', 'slug')->ignore($this->route('country'))],
            'flagEmoji' => ['nullable', 'string', 'max:12'],
            'flagImage' => ['nullable', 'string', 'max:255'],
            'introduction' => ['nullable', 'string', 'max:2000'],
            'keyTopics' => ['nullable', 'array'],
            'keyTopics.*' => ['string', 'max:80'],
            // Optional explorer-map coordinates (degrees).
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'sortOrder' => ['nullable', 'integer', 'min:0', 'max:65535'],
            'isPublished' => ['boolean'],
        ];
    }
}
