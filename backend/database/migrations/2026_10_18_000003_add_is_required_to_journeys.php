<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Culture Path: journeys may be required or optional. Split out of the
 * original learning-materials migration which had already run before this
 * column was added to it.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('journeys', 'is_required')) {
            Schema::table('journeys', function (Blueprint $table) {
                $table->boolean('is_required')->default(true)->after('is_published');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('journeys', 'is_required')) {
            Schema::table('journeys', fn (Blueprint $t) => $t->dropColumn('is_required'));
        }
    }
};
