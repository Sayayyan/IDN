<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScenarioSituationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'scenarioId' => $this->scenario_id,
            'order' => $this->order,
            'storyText' => $this->story_text,
            'characterName' => $this->character_name,
            'characterAvatar' => $this->character_avatar,
            'illustrationUrl' => $this->illustration_url,
            'isEntry' => $this->is_entry,
            'choices' => $this->whenLoaded('choices', fn () => ScenarioChoiceResource::collection($this->choices)),
        ];
    }
}
