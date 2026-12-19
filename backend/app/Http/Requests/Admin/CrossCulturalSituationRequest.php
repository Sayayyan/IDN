<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class CrossCulturalSituationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'order' => ['sometimes', 'integer', 'min:0', 'max:65535'],
            'title' => ['nullable', 'string', 'max:200'],
            'titleId' => ['nullable', 'string', 'max:200'],
            'situation' => ['required', 'string'],
            'situationId' => ['nullable', 'string'],
            'learningObjective' => ['nullable', 'string', 'max:255'],
            'relatedTopic' => ['nullable', 'string', 'max:120'],
            'cultureAContext' => ['nullable', 'string'],
            'cultureAContextId' => ['nullable', 'string'],
            'cultureBContext' => ['nullable', 'string'],
            'cultureBContextId' => ['nullable', 'string'],
            'note' => ['nullable', 'string'],
            'noteId' => ['nullable', 'string'],
        ];
    }

    public function attributesForModel(): array
    {
        $keys = [
            'order' => 'order',
            'title' => 'title',
            'titleId' => 'title_id',
            'situation' => 'situation',
            'situationId' => 'situation_id',
            'learningObjective' => 'learning_objective',
            'relatedTopic' => 'related_topic',
            'cultureAContext' => 'culture_a_context',
            'cultureAContextId' => 'culture_a_context_id',
            'cultureBContext' => 'culture_b_context',
            'cultureBContextId' => 'culture_b_context_id',
            'note' => 'note',
            'noteId' => 'note_id',
        ];

        $result = [];
        foreach ($this->validated() as $key => $value) {
            $result[$keys[$key]] = $value;
        }

        return $result;
    }
}
