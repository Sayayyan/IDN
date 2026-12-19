<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['attempt_id', 'situation_id', 'choice_id', 'selected_at', 'request_key'])]
class UserScenarioChoice extends Model
{
    public $timestamps = false;

    protected $casts = [
        'selected_at' => 'datetime',
    ];

    public function attempt(): BelongsTo
    {
        return $this->belongsTo(UserScenarioAttempt::class, 'attempt_id');
    }

    public function situation(): BelongsTo
    {
        return $this->belongsTo(ScenarioSituation::class);
    }

    public function choice(): BelongsTo
    {
        return $this->belongsTo(ScenarioChoice::class);
    }
}
