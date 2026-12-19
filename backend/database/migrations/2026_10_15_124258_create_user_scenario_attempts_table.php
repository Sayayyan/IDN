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
        Schema::create('user_scenario_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('scenario_id')->constrained()->cascadeOnDelete();
            $table->timestamp('started_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();
            $table->unsignedSmallInteger('communication_score')->default(0);
            $table->unsignedSmallInteger('respect_score')->default(0);
            $table->unsignedSmallInteger('adaptability_score')->default(0);
            $table->unsignedSmallInteger('cultural_knowledge_score')->default(0);
            $table->boolean('is_completed')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'scenario_id', 'is_completed']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_scenario_attempts');
    }
};
