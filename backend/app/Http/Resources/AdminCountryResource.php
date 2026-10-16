<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Admin-facing country payload. Unlike the public resource, this exposes
 * draft state (is_published, sort_order, key_topics) for the CMS.
 */
class AdminCountryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'flagEmoji' => $this->flag_emoji,
            'flagImage' => $this->flag_image,
            'introduction' => $this->introduction,
            'keyTopics' => $this->key_topics ?? [],
            'sortOrder' => $this->sort_order,
            'isPublished' => $this->is_published,
            'createdAt' => $this->created_at,
            'updatedAt' => $this->updated_at,
            'journeyCount' => $this->whenCounted('journeys'),
        ];
    }
}
