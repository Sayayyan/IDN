<?php

namespace Database\Seeders;

use App\Models\Country;
use Illuminate\Database\Seeder;

class CountrySeeder extends Seeder
{
    /**
     * `latitude`/`longitude` are optional map coordinates used by the
     * explorer map. They are objective geographic centroids, not cultural
     * claims, and an Admin can edit or clear them at any time.
     */
    public function run(): void
    {
        $countries = [
            [
                'name' => 'Indonesia',
                'slug' => 'indonesia',
                'flag_emoji' => '🇮🇩',
                'introduction' => 'An archipelago of over 17,000 islands, Indonesia is home to hundreds of ethnic groups. Communication here often emphasizes harmony, respect for elders, and indirectness in sensitive situations.',
                'key_topics' => ['Hospitality', 'Respect for elders', 'Indirect communication', 'Gotong royong'],
                'latitude' => -0.789275,
                'longitude' => 113.921327,
                'sort_order' => 1,
                'is_published' => true,
            ],
            [
                'name' => 'Japan',
                'slug' => 'japan',
                'flag_emoji' => '🇯🇵',
                'introduction' => 'Japan blends deep tradition with modern precision. Communication is shaped by formality, hierarchy, and reading between the lines, what is left unsaid often matters as much as what is spoken.',
                'key_topics' => ['Formality', 'Hierarchy', 'Indirectness', 'Group harmony'],
                'latitude' => 36.204824,
                'longitude' => 138.252924,
                'sort_order' => 2,
                'is_published' => true,
            ],
            [
                'name' => 'South Korea',
                'slug' => 'south-korea',
                'flag_emoji' => '🇰🇷',
                'introduction' => 'South Korean communication is shaped by age, status, and relationship. Honorifics and titles carry real meaning, and the line between formal and informal speech marks social distance.',
                'key_topics' => ['Honorifics', 'Age hierarchy', 'Nunchi', 'Social etiquette'],
                'latitude' => 35.907757,
                'longitude' => 127.766922,
                'sort_order' => 3,
                'is_published' => true,
            ],
            [
                'name' => 'United Kingdom',
                'slug' => 'united-kingdom',
                'flag_emoji' => '🇬🇧',
                'introduction' => 'British communication favors politeness, understatement, and humor. Directness is often softened, and what sounds like a small remark may carry strong feeling.',
                'key_topics' => ['Politeness', 'Understatement', 'Irony', 'Queueing etiquette'],
                'latitude' => 55.378051,
                'longitude' => -3.435973,
                'sort_order' => 4,
                'is_published' => true,
            ],
        ];

        foreach ($countries as $data) {
            Country::create($data);
        }
    }
}
