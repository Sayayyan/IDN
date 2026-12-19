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
        Schema::create('user_scenario_choices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attempt_id')->constrained('user_scenario_attempts')->cascadeOnDelete();
            $table->foreignId('situation_id')->constrained('scenario_situations')->cascadeOnDelete();
            $table->foreignId('choice_id')->constrained('scenario_choices')->cascadeOnDelete();
            $table->timestamp('selected_at')->useCurrent();

            $table->index('attempt_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_scenario_choices');
    }
};
