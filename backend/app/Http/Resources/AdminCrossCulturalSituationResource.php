<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminCrossCulturalSituationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'challengeId' => $this->challenge_id,
            'order' => $this->order,
            'title' => $this->title,
            'titleId' => $this->title_id,
            'situation' => $this->situation,
            'situationId' => $this->situation_id,
            'learningObjective' => $this->learning_objective,
            'relatedTopic' => $this->related_topic,
            'cultureAContext' => $this->culture_a_context,
            'cultureAContextId' => $this->culture_a_context_id,
            'cultureBContext' => $this->culture_b_context,
            'cultureBContextId' => $this->culture_b_context_id,
            'note' => $this->note,
            'noteId' => $this->note_id,
            'choices' => $this->whenLoaded('choices', fn () => AdminCrossCulturalChoiceResource::collection($this->choices)),
        ];
    }
}
