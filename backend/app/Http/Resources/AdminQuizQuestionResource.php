<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminQuizQuestionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'quizId' => $this->quiz_id,
            'questionText' => $this->question_text,
            'type' => $this->type,
            'audioUrl' => $this->audio_url,
            'order' => $this->order,
            'options' => $this->whenLoaded('options', fn () => AdminQuizOptionResource::collection($this->options)),
        ];
    }
}
