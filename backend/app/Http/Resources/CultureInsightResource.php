<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CultureInsightResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'lessonId' => $this->lesson_id,
            'title' => $this->title,
            'body' => $this->body,
            'sortOrder' => $this->sort_order,
        ];
    }
}
