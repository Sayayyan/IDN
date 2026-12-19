<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LessonSectionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $metadata = $this->metadata;
        if ($this->type === 'knowledge_check' && ! ($request->routeIs('admin.*') && $request->user()?->role === 'admin')) {
            $metadata = ['options' => collect($metadata['options'] ?? [])
                ->filter(fn ($option) => is_array($option) && is_string($option['id'] ?? null) && is_string($option['text'] ?? null))
                ->values()->map(fn ($option) => [
                    'id' => $option['id'], 'text' => $option['text'],
                ])->all()];
        }

        return [
            'id' => $this->id,
            'lessonId' => $this->lesson_id,
            'type' => $this->type,
            'title' => $this->title,
            'content' => $this->content,
            'metadata' => $metadata,
            'sortOrder' => $this->sort_order,
        ];
    }
}
