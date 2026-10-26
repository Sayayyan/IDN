<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminCrossCulturalChoiceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'situationId' => $this->situation_id,
            'sortOrder' => $this->sort_order,
            'text' => $this->text,
            'textId' => $this->text_id,
            'suitability' => $this->suitability,
            'feedback' => $this->feedback,
            'feedbackId' => $this->feedback_id,
            'culturalReason' => $this->cultural_reason,
            'culturalReasonId' => $this->cultural_reason_id,
        ];
    }
}
