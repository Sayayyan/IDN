<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'user_id', 'origin_country_id', 'active_country_id', 'display_name', 'avatar_url',
    'learning_goal', 'preferred_theme', 'onboarding_completed',
])]
class UserProfile extends Model
{
    protected $casts = [
        'onboarding_completed' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function originCountry(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'origin_country_id');
    }

    public function activeCountry(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'active_country_id');
    }
}
