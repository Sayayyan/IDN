<?php

namespace Database\Seeders;

use App\Models\Team;
use Illuminate\Database\Seeder;

/**
 * Starter teams for the Team Board (sample data, as the brief allows).
 * Teams start empty: their points only ever come from real members' XP.
 */
class TeamSeeder extends Seeder
{
    public function run(): void
    {
        $teams = [
            ['name' => 'Nusantara Explorers', 'description' => 'Belajar budaya bersama lintas sekolah di Indonesia. Learning cultures together across Indonesian schools.'],
            ['name' => 'Sakura Bridge', 'description' => 'Tim untuk penjelajah budaya Jepang. A team for explorers of Japanese culture.'],
            ['name' => 'Hanok Friends', 'description' => 'Berlatih bahasa dan sopan santun Korea bersama. Practising Korean language and manners together.'],
            ['name' => 'Tea Time Club', 'description' => 'Menjelajah kebiasaan sehari-hari di Britania Raya. Exploring everyday customs in the United Kingdom.'],
        ];

        foreach ($teams as $team) {
            Team::firstOrCreate(
                ['slug' => str($team['name'])->slug()->toString()],
                ['name' => $team['name'], 'description' => $team['description']],
            );
        }
    }
}
