<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * A cross-school learner team on the Team Board. Points are never stored:
 * they are the sum of the members' XP, so they cannot drift from the ledger.
 */
#[Fillable(['name', 'slug', 'school', 'description', 'created_by'])]
class Team extends Model
{
    public const MAX_MEMBERS = 10;

    public function members(): HasMany
    {
        return $this->hasMany(TeamMember::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
