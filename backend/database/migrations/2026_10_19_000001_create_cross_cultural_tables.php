<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cross-Cultural Challenge content model.
     *
     * Bilingual layout mirrors the culture comparison tables (base column +
     * `_id` variant), while situations/choices mirror the scenario player
     * structure. Learner progress lives in `cross_cultural_completions`,
     * so XP and stamps stay idempotent through the existing ledger.
     */
    public function up(): void
    {
        Schema::create('cross_cultural_challenges', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('title', 200);
            $table->string('title_id', 200)->nullable();
            $table->text('description')->nullable();
            $table->text('description_id')->nullable();
            $table->foreignId('country_a_id')->constrained('countries')->cascadeOnDelete();
            $table->foreignId('country_b_id')->constrained('countries')->cascadeOnDelete();
            $table->unsignedSmallInteger('estimated_minutes')->default(5);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_published')->default(false);
            $table->timestamps();

            $table->unique(['country_a_id', 'country_b_id', 'slug']);
            $table->index('is_published');
        });

        Schema::create('cross_cultural_situations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('challenge_id')->constrained('cross_cultural_challenges')->cascadeOnDelete();
            $table->unsignedSmallInteger('order')->default(0);
            $table->string('title', 200)->nullable();
            $table->string('title_id', 200)->nullable();
            $table->text('situation');
            $table->text('situation_id')->nullable();
            $table->string('learning_objective')->nullable();
            $table->string('related_topic')->nullable();
            $table->text('culture_a_context')->nullable();
            $table->text('culture_a_context_id')->nullable();
            $table->text('culture_b_context')->nullable();
            $table->text('culture_b_context_id')->nullable();
            $table->text('note')->nullable();
            $table->text('note_id')->nullable();
            $table->timestamps();

            $table->index(['challenge_id', 'order']);
        });

        Schema::create('cross_cultural_choices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('situation_id')->constrained('cross_cultural_situations')->cascadeOnDelete();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->text('text');
            $table->text('text_id')->nullable();
            // highly_appropriate | acceptable | less_appropriate
            $table->string('suitability', 32)->default('acceptable');
            $table->text('feedback')->nullable();
            $table->text('feedback_id')->nullable();
            $table->text('cultural_reason')->nullable();
            $table->text('cultural_reason_id')->nullable();
            $table->timestamps();

            $table->index(['situation_id', 'sort_order']);
        });

        Schema::create('cross_cultural_completions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('challenge_id')->constrained('cross_cultural_challenges')->cascadeOnDelete();
            $table->timestamp('completed_at');
            $table->timestamps();

            // One completion per learner per challenge; replays stay no-ops.
            $table->unique(['user_id', 'challenge_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cross_cultural_completions');
        Schema::dropIfExists('cross_cultural_choices');
        Schema::dropIfExists('cross_cultural_situations');
        Schema::dropIfExists('cross_cultural_challenges');
    }
};
