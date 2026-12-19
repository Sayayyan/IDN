<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Backfills map coordinates for cultures that already exist in a running
 * database. Country centroids are objective geographic facts, not authored
 * cultural claims. Values are only written when the Admin has not set any
 * coordinate yet, so an editorial choice is never overwritten.
 */
return new class extends Migration
{
    private const CENTROIDS = [
        'indonesia' => [-0.789275, 113.921327],
        'japan' => [36.204824, 138.252924],
        'south-korea' => [35.907757, 127.766922],
        'united-kingdom' => [55.378051, -3.435973],
    ];

    public function up(): void
    {
        foreach (self::CENTROIDS as $slug => [$latitude, $longitude]) {
            DB::table('countries')
                ->where('slug', $slug)
                ->whereNull('latitude')
                ->whereNull('longitude')
                ->update(['latitude' => $latitude, 'longitude' => $longitude]);
        }
    }

    public function down(): void
    {
        DB::table('countries')->whereIn('slug', array_keys(self::CENTROIDS))->update([
            'latitude' => null,
            'longitude' => null,
        ]);
    }
};
