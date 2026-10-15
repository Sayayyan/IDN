<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'slug', 'name', 'description', 'icon', 'xp_reward',
    'requirement_type', 'requirement_value',
])]
class Achievement extends Model
{
    protected $casts = [
        'xp_reward' => 'integer',
        'requirement_value' => 'integer',
    ];
}
