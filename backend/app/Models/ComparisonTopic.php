<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['slug', 'title', 'title_id', 'sort_order', 'is_published'])]
class ComparisonTopic extends Model
{
    protected $casts = [
        'sort_order' => 'integer',
        'is_published' => 'boolean',
    ];

    public function entries(): HasMany
    {
        return $this->hasMany(ComparisonEntry::class, 'topic_id');
    }
}
