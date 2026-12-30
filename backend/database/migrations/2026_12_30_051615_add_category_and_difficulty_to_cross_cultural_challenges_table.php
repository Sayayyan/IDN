<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Missions are grouped by the brief's three tracks (technology, language,
     * leadership) and carry a difficulty so learners can filter them.
     */
    public function up(): void
    {
        Schema::table('cross_cultural_challenges', function (Blueprint $table) {
            $table->string('category', 32)->default('language')->after('description_id');
            $table->string('difficulty', 16)->default('beginner')->after('category');
            $table->index('category');
        });
    }

    public function down(): void
    {
        Schema::table('cross_cultural_challenges', function (Blueprint $table) {
            $table->dropIndex(['category']);
            $table->dropColumn(['category', 'difficulty']);
        });
    }
};
