<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A structured content block inside a Learning Material. Types map to
 * dedicated renderers on the reading page (text, culture_note, expression,
 * example, tip, key_takeaway). Content is plain text/markdown-lite, never
 * raw HTML.
 */
#[Fillable(['lesson_id', 'type', 'title', 'content', 'metadata', 'sort_order'])]
class LessonSection extends Model
{
    public const TYPES = ['text', 'culture_note', 'expression', 'example', 'tip', 'warning', 'key_takeaway', 'knowledge_check'];

    protected $casts = [
        'metadata' => 'array',
        'sort_order' => 'integer',
    ];

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
