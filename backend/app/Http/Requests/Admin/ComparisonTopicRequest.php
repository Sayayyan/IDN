<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ComparisonTopicRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'slug' => ['required', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('comparison_topics', 'slug')->ignore($this->route('comparison_topic'))],
            'title' => ['required', 'string', 'max:200'],
            'titleId' => ['nullable', 'string', 'max:200'],
            'sortOrder' => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'isPublished' => ['sometimes', 'boolean'],
        ];
    }

    public function attributesForModel(): array
    {
        $keys = ['slug' => 'slug', 'title' => 'title', 'titleId' => 'title_id', 'sortOrder' => 'sort_order', 'isPublished' => 'is_published'];
        $result = [];
        foreach ($this->validated() as $key => $value) {
            $result[$keys[$key]] = $value;
        }

        return $result;
    }
}
