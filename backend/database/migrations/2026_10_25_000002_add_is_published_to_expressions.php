<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Practice-only expressions (plausible wrong answers) must stay out of the
     * material's expression list while remaining available to the practice
     * player and server-side grading.
     */
    public function up(): void
    {
        Schema::table('expressions', function (Blueprint $table) {
            $table->boolean('is_published')->default(true)->after('sort_order');
            $table->index(['lesson_id', 'is_published']);
        });
    }

    public function down(): void
    {
        Schema::table('expressions', function (Blueprint $table) {
            $table->dropIndex(['lesson_id', 'is_published']);
            $table->dropColumn('is_published');
        });
    }
};
