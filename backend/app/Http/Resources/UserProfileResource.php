<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'displayName' => $this->display_name,
            'avatarUrl' => $this->avatar_url,
            'originCountryId' => $this->origin_country_id,
            'learningGoal' => $this->learning_goal,
            'preferredTheme' => $this->preferred_theme,
            'onboardingCompleted' => $this->onboarding_completed,
        ];
    }
}
