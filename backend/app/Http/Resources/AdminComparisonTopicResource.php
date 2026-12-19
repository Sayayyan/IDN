<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminComparisonTopicResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'titleId' => $this->title_id,
            'sortOrder' => $this->sort_order,
            'isPublished' => $this->is_published,
        ];
    }
}
