<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Public quiz payload. Correct answers are intentionally excluded — the
 * client learns the outcome only after submitting the attempt.
 */
class QuizResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'journeyId' => $this->journey_id,
            'title' => $this->title,
            'description' => $this->description,
            'xpReward' => $this->xp_reward,
            'passThreshold' => $this->pass_threshold,
            'isPublished' => $this->is_published,
            'questionCount' => $this->whenCounted('questions'),
            'questions' => $this->whenLoaded('questions', fn () => QuizQuestionResource::collection($this->questions)),
        ];
    }
}
