<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminQuizOptionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'questionId' => $this->question_id,
            'optionText' => $this->option_text,
            'isCorrect' => $this->is_correct,
            'explanation' => $this->explanation,
            'sortOrder' => $this->sort_order,
        ];
    }
}
