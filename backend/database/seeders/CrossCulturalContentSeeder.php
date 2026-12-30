<?php

namespace Database\Seeders;

use App\Models\Achievement;
use App\Models\Country;
use App\Models\CrossCulturalChallenge;
use App\Models\CrossCulturalChoice;
use App\Models\CrossCulturalSituation;
use Illuminate\Database\Seeder;

/**
 * Demo content for the Cross-Cultural Challenge ("Tantangan Lintas Budaya").
 *
 * Sits beside the existing seeders without touching any of their rows:
 * challenges are upserted by slug, situations by (challenge, order) and
 * choices by (situation, sort_order). Every learner-facing string is filled
 * in both English and Indonesian. Culture notes always add information the
 * two per-country contexts do not already repeat, and no situation assumes a
 * whole country behaves one way. Sentence text avoids arrows and question
 * marks stay natural. `[nama]` stands for the learner.
 */
class CrossCulturalContentSeeder extends Seeder
{
    /** Choice payload keys (kept short because the data files are wordy). */
    private const SUITABILITY = ['h' => 'highly_appropriate', 'a' => 'acceptable', 'l' => 'less_appropriate'];

    /**
     * Mission track and difficulty for the challenges in parts A-C, which
     * predate the categories. Part D carries its own values.
     *
     * @var array<string, array{0: string, 1: string}>
     */
    private const TRACKS = [
        'first-day-introductions' => ['language', 'beginner'],
        'classrooms-and-clubs' => ['leadership', 'beginner'],
        'everyday-politeness' => ['language', 'beginner'],
        'visiting-a-friends-home' => ['language', 'intermediate'],
        'gifts-and-thanks' => ['language', 'intermediate'],
        'sharing-a-meal' => ['language', 'intermediate'],
    ];

    public function run(): void
    {
        $countries = Country::query()->where('is_published', true)->get()->keyBy('slug');

        foreach (array_merge(
            CrossCulturalSeedContentA::challenges(),
            CrossCulturalSeedContentB::challenges(),
            CrossCulturalSeedContentC::challenges(),
            CrossCulturalSeedContentD::challenges()
        ) as $data) {
            $countryA = $countries->get($data['a']);
            $countryB = $countries->get($data['b']);
            if ($countryA === null || $countryB === null || $countryA->id === $countryB->id) {
                continue;
            }

            $challenge = CrossCulturalChallenge::updateOrCreate(
                ['slug' => $data['slug']],
                [
                    'title' => $data['title'],
                    'title_id' => $data['title_id'],
                    'description' => $data['description'],
                    'description_id' => $data['description_id'],
                    'category' => $data['category'] ?? self::TRACKS[$data['slug']][0] ?? 'language',
                    'difficulty' => $data['difficulty'] ?? self::TRACKS[$data['slug']][1] ?? 'beginner',
                    'country_a_id' => $countryA->id,
                    'country_b_id' => $countryB->id,
                    'estimated_minutes' => $data['minutes'],
                    'sort_order' => $data['order'],
                    'is_published' => true,
                ]
            );

            foreach ($data['situations'] as $situationData) {
                $situation = CrossCulturalSituation::updateOrCreate(
                    ['challenge_id' => $challenge->id, 'order' => $situationData['order']],
                    [
                        'title' => $situationData['title'] ?? null,
                        'title_id' => $situationData['title_id'] ?? null,
                        'situation' => $situationData['situation'],
                        'situation_id' => $situationData['situation_id'],
                        'learning_objective' => $situationData['objective'] ?? null,
                        'related_topic' => $situationData['topic'] ?? null,
                        'culture_a_context' => $situationData['contextA'],
                        'culture_a_context_id' => $situationData['contextA_id'],
                        'culture_b_context' => $situationData['contextB'],
                        'culture_b_context_id' => $situationData['contextB_id'],
                        'note' => $situationData['note'],
                        'note_id' => $situationData['note_id'],
                    ]
                );

                foreach ($situationData['choices'] as $index => $choiceData) {
                    CrossCulturalChoice::updateOrCreate(
                        ['situation_id' => $situation->id, 'sort_order' => $index + 1],
                        [
                            'text' => $choiceData['t'],
                            'text_id' => $choiceData['ti'],
                            'suitability' => self::SUITABILITY[$choiceData['s']],
                            'feedback' => $choiceData['f'],
                            'feedback_id' => $choiceData['fi'],
                            'cultural_reason' => $choiceData['r'] ?? null,
                            'cultural_reason_id' => $choiceData['ri'] ?? null,
                        ]
                    );
                }
            }
        }

        foreach ($this->achievements() as $achievement) {
            Achievement::updateOrCreate(['slug' => $achievement['slug']], $achievement);
        }
    }

    /**
     * New cross-cultural achievement ladder. Values stay dynamic in the
     * backend (published challenges and published countries), so no count
     * hardcodes the catalogue size.
     */
    private function achievements(): array
    {
        return [
            [
                'slug' => 'culture-connector',
                'name' => 'Culture Connector',
                'description' => 'Complete your first Cross-Cultural Challenge.',
                'icon' => 'bridge',
                'xp_reward' => 50,
                'requirement_type' => 'cross_cultural_challenges_completed',
                'requirement_value' => 1,
            ],
            [
                'slug' => 'culture-ambassador',
                'name' => 'Culture Ambassador',
                'description' => 'Complete three Cross-Cultural Challenges.',
                'icon' => 'globe',
                'xp_reward' => 100,
                'requirement_type' => 'cross_cultural_challenges_completed',
                'requirement_value' => 3,
            ],
            [
                'slug' => 'two-cultures-open',
                'name' => 'Two Cultures Open',
                'description' => 'Complete the required Culture Paths of two countries.',
                'icon' => 'door-open',
                'xp_reward' => 75,
                'requirement_type' => 'countries_completed',
                'requirement_value' => 2,
            ],
        ];
    }
}
