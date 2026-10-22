<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('comparison_topics', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('title', 200);
            $table->string('title_id', 200)->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_published')->default(false);
            $table->timestamps();
        });

        Schema::create('comparison_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('topic_id')->constrained('comparison_topics')->cascadeOnDelete();
            $table->foreignId('country_id')->constrained()->cascadeOnDelete();
            $table->text('content');
            $table->text('content_id')->nullable();
            $table->text('context_note')->nullable();
            $table->text('context_note_id')->nullable();
            $table->text('source_note')->nullable();
            $table->foreignId('related_lesson_id')->nullable()->constrained('lessons')->nullOnDelete();
            $table->boolean('is_published')->default(false);
            $table->timestamps();
            $table->unique(['topic_id', 'country_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comparison_entries');
        Schema::dropIfExists('comparison_topics');
    }
};
