<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * `isCorrect` is deliberately omitted so quiz answers cannot be scraped
 * from the network tab before the attempt is submitted.
 */
class QuizOptionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'questionId' => $this->question_id,
            'optionText' => $this->option_text,
            'sortOrder' => $this->sort_order,
        ];
    }
}
