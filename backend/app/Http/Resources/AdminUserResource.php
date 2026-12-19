<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Admin user record. Includes role, XP, level, and activity counts.
 * Passwords are never serialized.
 */
class AdminUserResource extends JsonResource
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
            'emailVerifiedAt' => $this->email_verified_at,
            'createdAt' => $this->created_at,
            'lessonsCompleted' => $this->whenCounted('lessonProgress'),
            'journeysCompleted' => $this->journeyProgress->filter(fn ($p) => $p->status === 'completed')->count(),
            'scenarioAttempts' => $this->whenCounted('scenarioAttempts'),
            'quizAttempts' => $this->whenCounted('quizAttempts'),
        ];
    }
}
