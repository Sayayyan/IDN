<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Adds the reading-material topic used by the Bahan Belajar filter:
 * basics (communication), school, home, community, climate, unique.
 *
 * Nullable on purpose: lessons authored before this change keep rendering, and
 * an Admin can leave a material unclassified.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('lessons', 'topic')) {
            return;
        }

        Schema::table('lessons', function (Blueprint $table) {
            $table->string('topic', 32)->nullable()->after('slug')->index();
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('lessons', 'topic')) {
            return;
        }

        Schema::table('lessons', function (Blueprint $table) {
            $table->dropIndex(['topic']);
            $table->dropColumn('topic');
        });
    }
};
