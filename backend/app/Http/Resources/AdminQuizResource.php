<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Admin quiz payload. Unlike the learner QuizResource this one includes
 * correct-answer flags and explanations so editors can audit questions.
 */
class AdminQuizResource extends JsonResource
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
            'createdAt' => $this->created_at,
            'updatedAt' => $this->updated_at,
            'questionCount' => $this->whenCounted('questions'),
            'questions' => $this->whenLoaded('questions', fn () => AdminQuizQuestionResource::collection($this->questions)),
        ];
    }
}
