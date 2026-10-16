<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'xpTotal' => $this->xp_total,
            'level' => $this->level,
            'profile' => new UserProfileResource($this->whenLoaded('profile')),
            'cultureInterestIds' => $this->whenLoaded('cultureInterests', fn () => $this->cultureInterests->pluck('id')->all()),
        ];
    }
}
