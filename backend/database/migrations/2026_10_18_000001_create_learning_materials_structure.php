<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Learning Materials: the "Bahan Belajar" stage.
 *
 * Existing lessons are extended in place (instead of introducing a parallel
 * content model) so user_lesson_progress remains the single authoritative
 * progress table. New columns support the reading experience and gating.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->string('slug')->nullable()->after('title');
            $table->text('summary')->nullable()->after('content');
            $table->unsignedSmallInteger('estimated_minutes')->default(5)->after('summary');
            $table->boolean('is_required')->default(true)->after('estimated_minutes');
            $table->boolean('is_published')->default(true)->after('is_required');

            $table->index(['journey_id', 'is_published', 'order']);
        });

        // Structured reading sections for each material.
        Schema::create('lesson_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_id')->constrained()->cascadeOnDelete();
            $table->string('type')->default('text');
            $table->string('title')->nullable();
            $table->text('content')->nullable();
            $table->json('metadata')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['lesson_id', 'sort_order']);
        });

        // Reading started (explicit completion already exists).
        Schema::table('user_lesson_progress', function (Blueprint $table) {
            $table->timestamp('started_at')->nullable()->after('lesson_id');
        });

        // Practice (Word Builder) completion per journey.
        Schema::table('user_journey_progress', function (Blueprint $table) {
            $table->timestamp('practice_completed_at')->nullable()->after('communication_score');
        });

        // Culture Path: journeys may be required or optional.
        Schema::table('journeys', function (Blueprint $table) {
            $table->boolean('is_required')->default(true)->after('is_published');
        });

        // Active Culture: one culture path at a time, stored authoritatively.
        Schema::table('user_profiles', function (Blueprint $table) {
            $table->foreignId('active_country_id')->nullable()->after('origin_country_id')
                ->constrained('countries')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('user_profiles', fn (Blueprint $t) => $t->dropConstrainedForeignId('active_country_id'));
        Schema::table('journeys', fn (Blueprint $t) => $t->dropColumn('is_required'));
        Schema::table('user_journey_progress', fn (Blueprint $t) => $t->dropColumn('practice_completed_at'));
        Schema::table('user_lesson_progress', fn (Blueprint $t) => $t->dropColumn('started_at'));
        Schema::dropIfExists('lesson_sections');
        Schema::table('lessons', function (Blueprint $t) {
            $t->dropIndex(['journey_id', 'is_published', 'order']);
            $t->dropColumn(['slug', 'summary', 'estimated_minutes', 'is_required', 'is_published']);
        });
    }
};
