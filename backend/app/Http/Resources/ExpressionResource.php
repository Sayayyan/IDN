<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExpressionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'lessonId' => $this->lesson_id,
            'originalText' => $this->original_text,
            'transliteration' => $this->transliteration,
            'translation' => $this->translation,
            'audioUrl' => $this->audio_url,
            'usageExplanation' => $this->usage_explanation,
            'formality' => $this->formality,
            'exampleSituation' => $this->example_situation,
            'sortOrder' => $this->sort_order,
        ];
    }
}
