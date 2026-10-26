<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'lesson_id', 'original_text', 'transliteration', 'translation',
    'audio_url', 'usage_explanation', 'formality', 'example_situation',
    'sort_order', 'is_published',
])]
class Expression extends Model
{
    protected $casts = [
        'sort_order' => 'integer',
        'is_published' => 'boolean',
    ];

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
