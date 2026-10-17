<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * A material start must not imply completion: completed_at must be NULL
 * until the user explicitly finishes the material.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user_lesson_progress', function (Blueprint $table) {
            $table->timestamp('completed_at')->nullable()->default(null)->change();
        });
    }

    public function down(): void
    {
        Schema::table('user_lesson_progress', function (Blueprint $table) {
            $table->timestamp('completed_at')->useCurrent()->change();
        });
    }
};
