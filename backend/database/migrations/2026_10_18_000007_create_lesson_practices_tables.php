<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Practice ("Latihan") stage: admin-authored word-builder exercises that
 * belong to a Learning Material lesson.
 *
 * A dedicated table is used (instead of deriving exercises from
 * expressions) because a lesson can hold several exercises of different
 * types, each with its own authored situation, feedback and culture note.
 * Expression metadata is referenced, never duplicated: `expression_id`
 * links back to the authoritative expression.
 *
 * `user_practice_progress` records the evidence for stage completion
 * (one row per learner + exercise), so practice completion is based on
 * actually arranging the answers instead of a self-declared button.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lesson_practices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->foreignId('expression_id')->nullable()->constrained('expressions')->nullOnDelete();

            // translation | situation_response | formality
            $table->string('type')->default('translation');

            $table->text('situation')->nullable();
            $table->text('prompt')->nullable();
            $table->text('source_text')->nullable();

            $table->text('expected_answer');
            $table->json('tokens')->nullable();

            $table->text('feedback_correct')->nullable();
            $table->text('feedback_retry')->nullable();
            $table->text('culture_note')->nullable();

            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_required')->default(true);
            $table->boolean('is_published')->default(true);
            $table->timestamps();

            $table->index(['lesson_id', 'is_published', 'sort_order']);
        });

        Schema::create('user_practice_progress', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('lesson_practice_id')->constrained('lesson_practices')->cascadeOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->unsignedInteger('attempts')->default(0);
            $table->timestamps();

            $table->unique(['user_id', 'lesson_practice_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_practice_progress');
        Schema::dropIfExists('lesson_practices');
    }
};
