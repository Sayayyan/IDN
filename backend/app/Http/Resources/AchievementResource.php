<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AchievementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'description' => $this->description,
            'icon' => $this->icon,
            'xpReward' => $this->xp_reward,
            'requirementType' => $this->requirement_type,
            'requirementValue' => $this->requirement_value,
            'unlockedAt' => $this->whenPivotLoaded('user_achievements', fn () => $this->pivot->unlocked_at),
        ];
    }
}
