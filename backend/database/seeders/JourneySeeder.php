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
                            ['title' => 'Formality shapes everything', 'body' => 'In many situations, the relationship between speakers (age, status, closeness) determines which form of a word to use. When unsure, the more formal option is commonly the safer choice. This is not about being cold, it is about showing respect until closeness is established.', 'sort_order' => 1],
                            ['title' => 'Yoroshiku onegaishimasu has no equivalent', 'body' => 'This phrase acknowledges that a relationship is beginning and asks for goodwill. Depending on context, it can mean "please take care of me," "let us work well together," or simply "pleased to meet you." It is one of the most culturally loaded phrases in Japanese.', 'sort_order' => 2],
                        ],
                    ],
                ],
            ],
            [
                'country_slug' => 'japan',
                'category_slug' => 'school-life',
                'title' => 'School Life',
                'description' => 'Navigate everyday interactions in a Japanese school, from morning greetings to speaking with senpai.',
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
                'lessons' => [
                    [
                        'title' => 'Greetings & Introductions',
                        'order' => 1,
                        'content' => 'Greetings in Indonesia are warm and often informal, yet respect for elders and status remains central. A smile is the default, it can mean welcome, agreement, or even gentle disagreement.',
                        'expressions' => [
                            ['original_text' => 'Halo', 'transliteration' => null, 'translation' => 'Hello', 'usage_explanation' => 'A friendly, all-purpose greeting. Common with peers and in informal settings.', 'formality' => 'neutral', 'example_situation' => 'Greeting a peer or someone your own age.', 'sort_order' => 1],
                            ['original_text' => 'Selamat pagi', 'transliteration' => null, 'translation' => 'Good morning', 'usage_explanation' => 'Time-based greeting. Adjust by time of day: siang (midday), sore (late afternoon), malam (evening).', 'formality' => 'neutral', 'example_situation' => 'Arriving at school or work in the morning.', 'sort_order' => 2],
                            ['original_text' => 'Apa kabar?', 'transliteration' => null, 'translation' => 'How are you?', 'usage_explanation' => 'A common way to ask after someone, used in many everyday conversations. The response can vary depending on the situation and how close you are to the person.', 'formality' => 'neutral', 'example_situation' => 'Meeting a friend, colleague, or acquaintance.', 'sort_order' => 3],
                            ['original_text' => 'Senang bertemu dengan Anda', 'transliteration' => null, 'translation' => 'Nice to meet you', 'usage_explanation' => 'Formal first-meeting phrase. With friends, "Senang kenal" is more natural.', 'formality' => 'formal', 'example_situation' => 'Being introduced to someone new in a formal setting.', 'sort_order' => 4],
                            ['original_text' => 'Terima kasih', 'transliteration' => null, 'translation' => 'Thank you', 'usage_explanation' => 'The cornerstone of politeness. Adding "banyak" ("Terima kasih banyak") means "thank you very much".', 'formality' => 'neutral', 'example_situation' => 'Receiving a gift, help, or a meal.', 'sort_order' => 5],
                        ],
                        'insights' => [
                            ['title' => 'The smile has many meanings', 'body' => 'In Indonesia a smile is not only happiness, it can signal empathy, apology, shyness, or soften a difficult moment. Reading the context matters more than reading the smile itself.', 'sort_order' => 1],
                            ['title' => 'Addressing elders respectfully', 'body' => 'When greeting someone older, it is common to use "Pak" (Bapak, for men) or "Bu" (Ibu, for women) before their name. This small gesture signals respect for seniority, which is commonly valued across the archipelago.', 'sort_order' => 2],
                        ],
                    ],
                    [
                        'title' => 'Showing Respect',
                        'order' => 2,
                        'content' => 'Respect is shown not just in words but in body language, a slight bow of the head, a softer voice, or offering a seat to an elder.',
                        'expressions' => [
                            ['original_text' => 'Permisi', 'transliteration' => null, 'translation' => 'Excuse me', 'usage_explanation' => 'Used to get attention politely or to pass through a group of people.', 'formality' => 'neutral', 'example_situation' => 'Entering a room or walking past someone.', 'sort_order' => 1],
                            ['original_text' => 'Maaf', 'transliteration' => null, 'translation' => 'Sorry / excuse me', 'usage_explanation' => 'A versatile apology and attention-getter, similar to sumimasen in Japanese.', 'formality' => 'neutral', 'example_situation' => 'Bumping into someone or needing to interrupt.', 'sort_order' => 2],
                            ['original_text' => 'Sama-sama', 'transliteration' => null, 'translation' => 'You\'re welcome', 'usage_explanation' => 'The standard response to "terima kasih".', 'formality' => 'neutral', 'example_situation' => 'After someone thanks you.', 'sort_order' => 3],
                        ],
                        'insights' => [
                            ['title' => 'Gotong royong: mutual help', 'body' => 'The idea of gotong royong, communal mutual assistance, shapes how people offer and accept help. Refusing help can sometimes read as cold. Accepting it gracefully is part of building trust.', 'sort_order' => 1],
                        ],
                    ],
                ],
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
                'lessons' => [
                    [
                        'title' => 'Greetings & Honorifics',
                        'order' => 1,
                        'content' => 'Korean social hierarchy is reflected in language itself. The verbs and titles you use change based on the listener\'s age and status, this is the honorific system.',
                        'expressions' => [
                            ['original_text' => '안녕하세요', 'transliteration' => 'Annyeonghaseyo', 'translation' => 'Hello (polite)', 'usage_explanation' => 'The standard polite greeting. Used with strangers, elders, and in most situations.', 'formality' => 'formal', 'example_situation' => 'Greeting a teacher or someone older.', 'sort_order' => 1],
                            ['original_text' => '안녕', 'transliteration' => 'Annyeong', 'translation' => 'Hi (casual)', 'usage_explanation' => 'Common between close friends of similar age. With someone older or in a formal setting, the polite form 안녕하세요 is the safer choice.', 'formality' => 'casual', 'example_situation' => 'Greeting a same-age friend.', 'sort_order' => 2],
                            ['original_text' => '처음 뵙겠습니다', 'transliteration' => 'Cheoeum boepgesseumnida', 'translation' => 'Nice to meet you (first time)', 'usage_explanation' => 'A formal phrase for first meetings, especially in business or with elders.', 'formality' => 'formal', 'example_situation' => 'Being introduced at a first meeting.', 'sort_order' => 3],
                            ['original_text' => '감사합니다', 'transliteration' => 'Gamsahamnida', 'translation' => 'Thank you (formal)', 'usage_explanation' => 'The standard formal thank-you. Casual form is "고마워" (gomawo).', 'formality' => 'formal', 'example_situation' => 'Receiving a gift or help from an elder.', 'sort_order' => 4],
                        ],
                        'insights' => [
                            ['title' => 'Age shapes the language', 'body' => 'In Korea, asking someone\'s age early in a relationship is commonly not considered impolite: it is how people work out which speech level and titles to use. Hierarchy by age shapes much of everyday speech.', 'sort_order' => 1],
                            ['title' => 'Sunbae and hoobae', 'body' => 'A sunbae (senior) is someone who started before you, at school, work, or a club. A hoobae (junior) came after. The sunbae-hoobae relationship carries expectations of guidance and respect that last for years.', 'sort_order' => 2],
                        ],
                    ],
                ],
            ],
            [
                'country_slug' => 'united-kingdom',
                'category_slug' => 'everyday-communication',
                'title' => 'Everyday Communication',
                'description' => 'Learn how politeness, understatement, and humor shape everyday British conversation.',
                'difficulty' => 'beginner',
                'sort_order' => 1,
                'xp_reward' => 280,
                'lessons' => [
                    [
                        'title' => 'Polite Small Talk',
                        'order' => 1,
                        'content' => 'British conversation leans heavily on understatement, indirectness, and the weather. "Not bad" can mean "excellent". "A bit of a problem" can mean "a serious problem".',
                        'expressions' => [
                            ['original_text' => 'How do you do?', 'transliteration' => null, 'translation' => 'A formal first-meeting greeting (not a real question)', 'usage_explanation' => 'Traditionally replied to with the same phrase, not with an actual report on how you are.', 'formality' => 'formal', 'example_situation' => 'Being introduced at a formal event.', 'sort_order' => 1],
                            ['original_text' => 'You alright?', 'transliteration' => null, 'translation' => 'Hello / How are you? (casual)', 'usage_explanation' => 'A very common informal greeting. It is not a question about your health, just say "Yeah, you?"', 'formality' => 'casual', 'example_situation' => 'Meeting a friend on the street.', 'sort_order' => 2],
                            ['original_text' => 'Lovely weather we\'re having', 'transliteration' => null, 'translation' => 'A common ice-breaker about the weather', 'usage_explanation' => 'Talking about the weather is a safe, friendly opener, the meaning matters less than the gesture of connection.', 'formality' => 'neutral', 'example_situation' => 'Starting a conversation with a neighbour or shopkeeper.', 'sort_order' => 3],
                            ['original_text' => 'Cheers', 'transliteration' => null, 'translation' => 'Thank you / goodbye / cheers', 'usage_explanation' => 'Remarkably versatile: thanks, bye, or a toast. Context tells you which.', 'formality' => 'casual', 'example_situation' => 'When someone holds a door or hands you something.', 'sort_order' => 4],
                            ['original_text' => 'Sorry', 'transliteration' => null, 'translation' => 'Apology / excuse me / what did you say?', 'usage_explanation' => 'Used to apologize, to get attention, or to ask someone to repeat themselves. Britain apologizes frequently as a social lubricant.', 'formality' => 'neutral', 'example_situation' => 'Bumping into someone or not hearing what was said.', 'sort_order' => 5],
                        ],
                        'insights' => [
                            ['title' => 'Understatement is a virtue', 'body' => 'Saying something is "quite good" may be high praise. "Not terrible" can be a compliment. Bragging or overstatement can read as boastful. Reading the gap between words and meaning is a key skill.', 'sort_order' => 1],
                            ['title' => 'Humor as connection', 'body' => 'Self-deprecation, irony, and dry humor are common ways to build rapport. Being the butt of your own joke is often a sign of friendliness, not low self-esteem.', 'sort_order' => 2],
                        ],
                    ],
                ],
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
