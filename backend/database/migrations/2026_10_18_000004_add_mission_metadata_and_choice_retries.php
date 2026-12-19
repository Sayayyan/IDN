<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scenarios', function (Blueprint $table) {
            $table->unsignedSmallInteger('estimated_duration_minutes')->nullable();
        });

        Schema::table('scenario_choices', function (Blueprint $table) {
            $table->foreignId('related_lesson_id')->nullable()->constrained('lessons')->nullOnDelete();
        });

        Schema::table('user_scenario_choices', function (Blueprint $table) {
            $table->string('request_key', 64)->nullable();
            $table->unique(['attempt_id', 'request_key']);
        });
    }

    public function down(): void
    {
        Schema::table('user_scenario_choices', function (Blueprint $table) {
            $table->dropUnique(['attempt_id', 'request_key']);
            $table->dropColumn('request_key');
        });

        Schema::table('scenario_choices', function (Blueprint $table) {
            $table->dropConstrainedForeignId('related_lesson_id');
        });

        Schema::table('scenarios', function (Blueprint $table) {
            $table->dropColumn('estimated_duration_minutes');
        });
    }
};
