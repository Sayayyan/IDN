<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Admin view of a practice exercise. Unlike the learner payload this
 * includes the solution so content editors can review what they authored.
 */
class LessonPracticeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $tokens = $this->answerTokens();

        return [
            'id' => $this->id,
            'lessonId' => $this->lesson_id,
            'expressionId' => $this->expression_id,
            'type' => $this->type,
            'situation' => $this->situation,
            'prompt' => $this->prompt,
            'sourceText' => $this->source_text,
            'expectedAnswer' => $this->expected_answer,
            'tokens' => $tokens,
            'feedbackCorrect' => $this->feedback_correct,
            'feedbackRetry' => $this->feedback_retry,
            'cultureNote' => $this->culture_note,
            'sortOrder' => (int) $this->sort_order,
            'isRequired' => (bool) $this->is_required,
            'isPublished' => (bool) $this->is_published,
            'interaction' => $this->isChoice() ? 'choose' : 'build',
            // Exercises a learner cannot answer (a single token, or a choice
            // without exactly one correct option) are skipped by the player,
            // so Admins must see that instead of silently publishing them.
            'isPlayable' => $this->isPlayable(),
            'options' => $this->whenLoaded('options', fn () => $this->options->map(fn ($option) => [
                'id' => $option->id,
                'expressionId' => $option->expression_id,
                'isCorrect' => (bool) $option->is_correct,
                'sortOrder' => (int) $option->sort_order,
                'label' => $option->expression?->original_text,
                'translation' => $option->expression?->translation,
                'formality' => $option->expression?->formality,
            ])->values()),
            'expression' => $this->whenLoaded('expression', fn () => [
                'id' => $this->expression->id,
                'originalText' => $this->expression->original_text,
                'translation' => $this->expression->translation,
            ]),
        ];
    }
}
