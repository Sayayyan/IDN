<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuizAttemptResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'quizId' => $this->quiz_id,
            'score' => $this->score,
            'total' => $this->total,
            'isPassed' => $this->is_passed,
            'startedAt' => $this->started_at,
            'completedAt' => $this->completed_at,
        ];
    }
}
