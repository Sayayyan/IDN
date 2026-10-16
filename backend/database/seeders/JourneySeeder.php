<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Country;
use App\Models\CultureInsight;
use App\Models\Expression;
use App\Models\Journey;
use App\Models\Lesson;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class JourneySeeder extends Seeder
{
    public function run(): void
    {
        $countryBySlug = Country::pluck('id', 'slug');

        $journeys = [
            [
                'country_slug' => 'japan',
                'category_slug' => 'first-meeting',
                'title' => 'Meeting New People',
                'description' => 'Learn how to greet, introduce yourself, and navigate formality when meeting someone new in Japan.',
                'difficulty' => 'beginner',
                'sort_order' => 1,
                'xp_reward' => 320,
                'lessons' => [
                    [
                        'title' => 'Greetings & Self-Introduction',
                        'order' => 1,
                        'content' => 'In Japan, the way you greet someone sets the tone for the entire relationship. Choose the right greeting based on time of day and formality.',
                        'expressions' => [
                            ['original_text' => 'こんにちは', 'transliteration' => 'Konnichiwa', 'translation' => 'Hello / Good afternoon', 'usage_explanation' => 'Standard daytime greeting, safe in most situations.', 'formality' => 'neutral', 'example_situation' => 'Meeting a classmate or shop staff during the day.', 'sort_order' => 1],
                            ['original_text' => 'はじめまして', 'transliteration' => 'Hajimemashite', 'translation' => 'Nice to meet you', 'usage_explanation' => 'Used only the first time you meet someone.', 'formality' => 'formal', 'example_situation' => 'Introducing yourself to someone new.', 'sort_order' => 2],
                            ['original_text' => 'よろしくおねがいします', 'transliteration' => 'Yoroshiku onegaishimasu', 'translation' => 'Please treat me well / I look forward to our relationship', 'usage_explanation' => 'No direct English equivalent. Used after introductions to express goodwill.', 'formality' => 'formal', 'example_situation' => 'End of a self-introduction.', 'sort_order' => 3],
                            ['original_text' => 'おはようございます', 'transliteration' => 'Ohayou gozaimasu', 'translation' => 'Good morning', 'usage_explanation' => 'Formal morning greeting. Casual form "おはよう" is for close peers.', 'formality' => 'formal', 'example_situation' => 'Arriving at school or work in the morning.', 'sort_order' => 4],
                            ['original_text' => 'すみません', 'transliteration' => 'Sumimasen', 'translation' => 'Excuse me / Sorry', 'usage_explanation' => 'Incredibly versatile: apology, attention-getter, or soft thank-you.', 'formality' => 'neutral', 'example_situation' => 'Approaching a stranger to ask for directions.', 'sort_order' => 5],
                        ],
                        'insights' => [
                            ['title' => 'Formality shapes everything', 'body' => 'In many situations, the relationship between speakers (age, status, closeness) determines which form of a word to use. When unsure, the more formal option is commonly the safer choice. This is not about being cold — it is about showing respect until closeness is established.', 'sort_order' => 1],
                            ['title' => 'Yoroshiku onegaishimasu has no equivalent', 'body' => 'This phrase acknowledges that a relationship is beginning and asks for goodwill. Depending on context, it can mean "please take care of me," "let us work well together," or simply "pleased to meet you." It is one of the most culturally loaded phrases in Japanese.', 'sort_order' => 2],
                        ],
                    ],
                ],
            ],
            [
                'country_slug' => 'japan',
                'category_slug' => 'school-life',
                'title' => 'School Life',
                'description' => 'Navigate everyday interactions in a Japanese school — from morning greetings to speaking with senpai.',
                'difficulty' => 'beginner',
                'sort_order' => 2,
                'xp_reward' => 280,
                'lessons' => [],
            ],
            [
                'country_slug' => 'japan',
                'category_slug' => 'dining',
                'title' => 'Dining',
                'description' => 'Learn dining etiquette: itadakimasu, chopstick rules, and how to thank your host.',
                'difficulty' => 'beginner',
                'sort_order' => 3,
                'xp_reward' => 300,
                'lessons' => [],
            ],
            [
                'country_slug' => 'indonesia',
                'category_slug' => 'first-meeting',
                'title' => 'Meeting New People',
                'description' => 'Discover how Indonesians greet, the role of smiles, and how to show respect across regions.',
                'difficulty' => 'beginner',
                'sort_order' => 1,
                'xp_reward' => 320,
                'lessons' => [],
            ],
            [
                'country_slug' => 'indonesia',
                'category_slug' => 'visiting-someone',
                'title' => 'Visiting Someone',
                'description' => 'Learn what to bring, how to enter a home, and how to be a thoughtful guest.',
                'difficulty' => 'beginner',
                'sort_order' => 2,
                'xp_reward' => 300,
                'lessons' => [],
            ],
            [
                'country_slug' => 'south-korea',
                'category_slug' => 'school-life',
                'title' => 'School & Social Life',
                'description' => 'Understand honorifics, the senpai-junior dynamic, and how to address classmates.',
                'difficulty' => 'beginner',
                'sort_order' => 1,
                'xp_reward' => 320,
                'lessons' => [],
            ],
            [
                'country_slug' => 'united-kingdom',
                'category_slug' => 'everyday-communication',
                'title' => 'Everyday Communication',
                'description' => 'Learn how politeness, understatement, and humor shape everyday British conversation.',
                'difficulty' => 'beginner',
                'sort_order' => 1,
                'xp_reward' => 280,
                'lessons' => [],
            ],
        ];

        $categories = Category::pluck('id', 'slug');

        foreach ($journeys as $j) {
            $journey = Journey::create([
                'country_id' => $countryBySlug[$j['country_slug']],
                'category_id' => $categories[$j['category_slug']],
                'title' => $j['title'],
                'slug' => Str::slug($j['title']).'-'.$j['country_slug'],
                'description' => $j['description'],
                'difficulty' => $j['difficulty'],
                'sort_order' => $j['sort_order'],
                'is_published' => true,
                'xp_reward' => $j['xp_reward'],
            ]);

            foreach ($j['lessons'] ?? [] as $lessonData) {
                $lesson = Lesson::create([
                    'journey_id' => $journey->id,
                    'title' => $lessonData['title'],
                    'order' => $lessonData['order'],
                    'content' => $lessonData['content'] ?? null,
                ]);

                foreach ($lessonData['expressions'] ?? [] as $exp) {
                    Expression::create(array_merge($exp, ['lesson_id' => $lesson->id]));
                }
                foreach ($lessonData['insights'] ?? [] as $insight) {
                    CultureInsight::create(array_merge($insight, ['lesson_id' => $lesson->id]));
                }
            }
        }
    }
}
