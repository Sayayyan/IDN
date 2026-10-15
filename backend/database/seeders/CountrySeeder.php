<?php

namespace Database\Seeders;

use App\Models\Country;
use Illuminate\Database\Seeder;

class CountrySeeder extends Seeder
{
    public function run(): void
    {
        $countries = [
            [
                'name' => 'Indonesia',
                'slug' => 'indonesia',
                'flag_emoji' => '🇮🇩',
                'introduction' => 'An archipelago of over 17,000 islands, Indonesia is home to hundreds of ethnic groups. Communication here often emphasizes harmony, respect for elders, and indirectness in sensitive situations.',
                'key_topics' => ['Hospitality', 'Respect for elders', 'Indirect communication', 'Gotong royong'],
                'sort_order' => 1,
                'is_published' => true,
            ],
            [
                'name' => 'Japan',
                'slug' => 'japan',
                'flag_emoji' => '🇯🇵',
                'introduction' => 'Japan blends deep tradition with modern precision. Communication is shaped by formality, hierarchy, and reading between the lines — what is left unsaid often matters as much as what is spoken.',
                'key_topics' => ['Formality', 'Hierarchy', 'Indirectness', 'Group harmony'],
                'sort_order' => 2,
                'is_published' => true,
            ],
            [
                'name' => 'South Korea',
                'slug' => 'south-korea',
                'flag_emoji' => '🇰🇷',
                'introduction' => 'South Korean communication is shaped by age, status, and relationship. Honorifics and titles carry real meaning, and the line between formal and informal speech marks social distance.',
                'key_topics' => ['Honorifics', 'Age hierarchy', 'Nunchi', 'Social etiquette'],
                'sort_order' => 3,
                'is_published' => true,
            ],
            [
                'name' => 'United Kingdom',
                'slug' => 'united-kingdom',
                'flag_emoji' => '🇬🇧',
                'introduction' => 'British communication favors politeness, understatement, and humor. Directness is often softened, and what sounds like a small remark may carry strong feeling.',
                'key_topics' => ['Politeness', 'Understatement', 'Irony', 'Queueing etiquette'],
                'sort_order' => 4,
                'is_published' => true,
            ],
        ];

        foreach ($countries as $data) {
            Country::create($data);
        }
    }
}
