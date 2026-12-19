<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Choice options for Practice ("Latihan") exercises.
 *
 * Short expressions such as "Apa kabar?" are not worth arranging word by
 * word, so those exercises ask the learner to pick the expression that fits
 * a situation or a level of formality instead. Options reference the
 * authoritative expression row, never a copy of its text: an option is an
 * expression from the same material, and exactly one of them is correct.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lesson_practice_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lesson_practice_id')->constrained('lesson_practices')->cascadeOnDelete();
            $table->foreignId('expression_id')->constrained('expressions')->cascadeOnDelete();
            $table->boolean('is_correct')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['lesson_practice_id', 'expression_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lesson_practice_options');
    }
};
