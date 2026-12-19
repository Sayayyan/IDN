<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('scenario_choices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('situation_id')->constrained('scenario_situations')->cascadeOnDelete();
            $table->string('choice_text');
            $table->string('feedback_title');
            $table->text('feedback_body');
            $table->string('feedback_category')->default('could_be_better'); // great|good|could_be_better
            $table->smallInteger('communication_impact')->default(0);
            $table->smallInteger('respect_impact')->default(0);
            $table->smallInteger('adaptability_impact')->default(0);
            $table->smallInteger('cultural_knowledge_impact')->default(0);
            $table->foreignId('next_situation_id')->nullable()
                ->constrained('scenario_situations')->cascadeOnDelete();
            $table->timestamps();

            $table->index('situation_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scenario_choices');
    }
};
