<?php

namespace Database\Seeders;

/**
 * Language support for the required Indonesia and Japan materials.
 *
 * The reading sections already live in {@see LearningMaterialContent}. This
 * catalog adds the expressions and cultural insights that make each required
 * material a complete lesson rather than reading-only. Optional context
 * materials stay reading-only on purpose, matching their original design.
 *
 * English is the source language; Indonesian copy lives in
 * `frontend/src/lib/content-id-extra.ts` keyed by these exact strings.
 */
final class LessonEnrichmentContent
{
    /**
     * @return array<string, array{
     *     expressions: array<int, array{
     *         original_text: string,
     *         transliteration: ?string,
     *         translation: string,
     *         usage_explanation: string,
     *         formality: string,
     *         example_situation: string,
     *         sort_order: int
     *     }>,
     *     insights: array<int, array{title: string, body: string, sort_order: int}>
     * }>
     */
    public static function all(): array
    {
        return [
            'mengenal-komunikasi-di-jepang' => [
                'expressions' => [
                    [
                        'original_text' => 'こんにちは',
                        'transliteration' => 'Konnichiwa',
                        'translation' => 'Hello / Good afternoon',
                        'usage_explanation' => 'Standard daytime greeting, safe in most situations.',
                        'formality' => 'neutral',
                        'example_situation' => 'Meeting a classmate or shop staff during the day.',
                        'sort_order' => 1,
                    ],
                    [
                        'original_text' => 'はじめまして',
                        'transliteration' => 'Hajimemashite',
                        'translation' => 'Nice to meet you',
                        'usage_explanation' => 'Used only the first time you meet someone.',
                        'formality' => 'formal',
                        'example_situation' => 'Introducing yourself to someone new.',
                        'sort_order' => 2,
                    ],
                    [
                        'original_text' => 'よろしくおねがいします',
                        'transliteration' => 'Yoroshiku onegaishimasu',
                        'translation' => 'Please treat me well / I look forward to our relationship',
                        'usage_explanation' => 'No direct English equivalent. Used after introductions to express goodwill.',
                        'formality' => 'formal',
                        'example_situation' => 'End of a self-introduction.',
                        'sort_order' => 3,
                    ],
                    [
                        'original_text' => 'おはようございます',
                        'transliteration' => 'Ohayou gozaimasu',
                        'translation' => 'Good morning',
                        'usage_explanation' => 'Formal morning greeting. Casual form "おはよう" is for close peers.',
                        'formality' => 'formal',
                        'example_situation' => 'Arriving at school or work in the morning.',
                        'sort_order' => 4,
                    ],
                    [
                        'original_text' => 'すみません',
                        'transliteration' => 'Sumimasen',
                        'translation' => 'Excuse me / Sorry',
                        'usage_explanation' => 'Incredibly versatile: apology, attention-getter, or soft thank-you.',
                        'formality' => 'neutral',
                        'example_situation' => 'Approaching a stranger to ask for directions.',
                        'sort_order' => 5,
                    ],
                ],
                'insights' => [
                    [
                        'title' => 'Formality shapes everything',
                        'body' => 'In many situations, the relationship between speakers (age, status, closeness) determines which form of a word to use. When unsure, the more formal option is commonly the safer choice. This is not about being cold, it is about showing respect until closeness is established.',
                        'sort_order' => 1,
                    ],
                    [
                        'title' => 'Yoroshiku onegaishimasu has no equivalent',
                        'body' => 'This phrase acknowledges that a relationship is beginning and asks for goodwill. Depending on context, it can mean "please take care of me," "let us work well together," or simply "pleased to meet you." It is one of the most culturally loaded phrases in Japanese.',
                        'sort_order' => 2,
                    ],
                ],
            ],
            'mengenal-komunikasi-di-indonesia' => [
                'expressions' => [
                    [
                        'original_text' => 'Halo',
                        'transliteration' => null,
                        'translation' => 'Hello',
                        'usage_explanation' => 'A friendly, all-purpose greeting. Common with peers and in informal settings.',
                        'formality' => 'neutral',
                        'example_situation' => 'Greeting a peer or someone your own age.',
                        'sort_order' => 1,
                    ],
                    [
                        'original_text' => 'Selamat pagi',
                        'transliteration' => null,
                        'translation' => 'Good morning',
                        'usage_explanation' => 'Time-based greeting. Adjust by time of day: siang (midday), sore (late afternoon), malam (evening).',
                        'formality' => 'neutral',
                        'example_situation' => 'Arriving at school or work in the morning.',
                        'sort_order' => 2,
                    ],
                    [
                        'original_text' => 'Apa kabar?',
                        'transliteration' => null,
                        'translation' => 'How are you?',
                        'usage_explanation' => 'A common way to ask after someone, used in many everyday conversations. The response can vary depending on the situation and how close you are to the person.',
                        'formality' => 'neutral',
                        'example_situation' => 'Meeting a friend, colleague, or acquaintance.',
                        'sort_order' => 3,
                    ],
                    [
                        'original_text' => 'Senang bertemu dengan Anda',
                        'transliteration' => null,
                        'translation' => 'Nice to meet you',
                        'usage_explanation' => 'Formal first-meeting phrase. With friends, "Senang kenal" is more natural.',
                        'formality' => 'formal',
                        'example_situation' => 'Being introduced to someone new in a formal setting.',
                        'sort_order' => 4,
                    ],
                    [
                        'original_text' => 'Terima kasih',
                        'transliteration' => null,
                        'translation' => 'Thank you',
                        'usage_explanation' => 'The cornerstone of politeness. Adding "banyak" ("Terima kasih banyak") means "thank you very much".',
                        'formality' => 'neutral',
                        'example_situation' => 'Receiving a gift, help, or a meal.',
                        'sort_order' => 5,
                    ],
                ],
                'insights' => [
                    [
                        'title' => 'The smile has many meanings',
                        'body' => 'In Indonesia a smile is not only happiness, it can signal empathy, apology, shyness, or soften a difficult moment. Reading the context matters more than reading the smile itself.',
                        'sort_order' => 1,
                    ],
                    [
                        'title' => 'Addressing elders respectfully',
                        'body' => 'When greeting someone older, it is common to use "Pak" (Bapak, for men) or "Bu" (Ibu, for women) before their name. This small gesture signals respect for seniority, which is commonly valued across the archipelago.',
                        'sort_order' => 2,
                    ],
                ],
            ],
            'sapaan-dan-perkenalan' => [
                'expressions' => [
                    [
                        'original_text' => 'おはよう',
                        'transliteration' => 'Ohayou',
                        'translation' => 'Good morning (casual)',
                        'usage_explanation' => 'Casual morning greeting used with close friends, family, or classmates you know well.',
                        'formality' => 'casual',
                        'example_situation' => 'Greeting a close classmate before the first lesson.',
                        'sort_order' => 1,
                    ],
                    [
                        'original_text' => 'こんばんは',
                        'transliteration' => 'Konbanwa',
                        'translation' => 'Good evening',
                        'usage_explanation' => 'Evening greeting used after dark in most everyday situations.',
                        'formality' => 'neutral',
                        'example_situation' => 'Greeting a neighbour or classmate in the evening.',
                        'sort_order' => 2,
                    ],
                    [
                        'original_text' => 'さようなら',
                        'transliteration' => 'Sayounara',
                        'translation' => 'Goodbye',
                        'usage_explanation' => 'A fairly formal goodbye. Among friends, "またね" or "じゃあね" is more common.',
                        'formality' => 'formal',
                        'example_situation' => 'Saying goodbye at the end of a school day.',
                        'sort_order' => 3,
                    ],
                    [
                        'original_text' => 'またね',
                        'transliteration' => 'Mata ne',
                        'translation' => 'See you',
                        'usage_explanation' => 'Casual goodbye between friends or classmates.',
                        'formality' => 'casual',
                        'example_situation' => 'Leaving a group of friends after school.',
                        'sort_order' => 4,
                    ],
                    [
                        'original_text' => 'おやすみなさい',
                        'transliteration' => 'Oyasuminasai',
                        'translation' => 'Good night',
                        'usage_explanation' => 'Polite goodnight, used before going to bed or leaving a home at night.',
                        'formality' => 'formal',
                        'example_situation' => 'Saying goodnight to your host family.',
                        'sort_order' => 5,
                    ],
                ],
                'insights' => [
                    [
                        'title' => 'Greetings change with the clock',
                        'body' => 'Japanese greetings are tied to the time of day. おはよう is used in the morning, こんにちは during the day, and こんばんは after dark. Using the wrong one can feel odd even when the words are polite.',
                        'sort_order' => 1,
                    ],
                    [
                        'title' => 'Goodbye has a register too',
                        'body' => 'さようなら can sound final or formal. Friends often use またね or じゃあね, while 失礼します is common when leaving a room or workplace. Match the goodbye to the relationship and the setting.',
                        'sort_order' => 2,
                    ],
                ],
            ],
            'formalitas-dan-hierarki' => [
                'expressions' => [
                    [
                        'original_text' => 'です',
                        'transliteration' => 'Desu',
                        'translation' => 'To be (polite copula)',
                        'usage_explanation' => 'The polite copula used to say that something is something. It is a safe default in most everyday conversations.',
                        'formality' => 'formal',
                        'example_situation' => 'Introducing yourself politely: "私は学生です。"',
                        'sort_order' => 1,
                    ],
                    [
                        'original_text' => 'ます',
                        'transliteration' => 'Masu',
                        'translation' => 'Polite verb ending',
                        'usage_explanation' => 'The polite ending for verbs. Using -masu forms is a reliable choice with teachers, strangers, and acquaintances.',
                        'formality' => 'formal',
                        'example_situation' => 'Saying what you do politely: "日本語を勉強します。"',
                        'sort_order' => 2,
                    ],
                    [
                        'original_text' => 'お願いします',
                        'transliteration' => 'Onegaishimasu',
                        'translation' => 'Please',
                        'usage_explanation' => 'A versatile polite phrase used when making a request, asking for a favour, or beginning a transaction.',
                        'formality' => 'formal',
                        'example_situation' => 'Asking a teacher for help after class.',
                        'sort_order' => 3,
                    ],
                    [
                        'original_text' => '失礼します',
                        'transliteration' => 'Shitsurei shimasu',
                        'translation' => 'Excuse me / I am leaving',
                        'usage_explanation' => 'Used when entering or leaving a room, interrupting, or excusing yourself politely. It is not only an apology.',
                        'formality' => 'formal',
                        'example_situation' => 'Leaving a classroom while the teacher is still present.',
                        'sort_order' => 4,
                    ],
                    [
                        'original_text' => 'ごめんなさい',
                        'transliteration' => 'Gomen nasai',
                        'translation' => 'I am sorry',
                        'usage_explanation' => 'A sincere apology, usually for a personal mistake. The casual form is ごめん.',
                        'formality' => 'neutral',
                        'example_situation' => 'Apologising to a classmate after bumping into them.',
                        'sort_order' => 5,
                    ],
                ],
                'insights' => [
                    [
                        'title' => 'Polite forms are a baseline',
                        'body' => 'The -desu/-masu style is the safest starting point with people you do not know well. It is not stiff in most everyday situations. It simply keeps the relationship comfortable while you learn the setting.',
                        'sort_order' => 1,
                    ],
                    [
                        'title' => 'Leaving a room is a social act',
                        'body' => 'In many Japanese classrooms and workplaces, people say 失礼します when entering or leaving a shared room. It acknowledges the people who remain and marks the change in activity.',
                        'sort_order' => 2,
                    ],
                ],
            ],
            'etika-saat-bertemu-orang-baru' => [
                'expressions' => [
                    [
                        'original_text' => 'お名前は何ですか',
                        'transliteration' => 'Onamae wa nan desu ka',
                        'translation' => 'What is your name?',
                        'usage_explanation' => 'A polite way to ask someone\'s name. Add -san to the other person\'s family name when you speak about them.',
                        'formality' => 'formal',
                        'example_situation' => 'Meeting a classmate for the first time.',
                        'sort_order' => 1,
                    ],
                    [
                        'original_text' => '私は…です',
                        'transliteration' => 'Watashi wa ... desu',
                        'translation' => 'I am ...',
                        'usage_explanation' => 'A simple polite self-introduction pattern. Replace the blank with your name, role, or nationality.',
                        'formality' => 'formal',
                        'example_situation' => 'Introducing yourself to a new group.',
                        'sort_order' => 2,
                    ],
                    [
                        'original_text' => 'どうぞよろしく',
                        'transliteration' => 'Douzo yoroshiku',
                        'translation' => 'Pleased to meet you / please treat me well',
                        'usage_explanation' => 'A shorter, slightly less formal version of よろしくおねがいします. It closes an introduction and asks for goodwill.',
                        'formality' => 'neutral',
                        'example_situation' => 'Ending a self-introduction with classmates.',
                        'sort_order' => 3,
                    ],
                    [
                        'original_text' => 'お会いできてうれしいです',
                        'transliteration' => 'Oai dekite ureshii desu',
                        'translation' => 'I am glad to meet you',
                        'usage_explanation' => 'A warm, polite phrase for a first meeting. It works well in both social and professional settings.',
                        'formality' => 'formal',
                        'example_situation' => 'Meeting a host family or a new colleague.',
                        'sort_order' => 4,
                    ],
                    [
                        'original_text' => 'お世話になります',
                        'transliteration' => 'Osewa ni narimasu',
                        'translation' => 'I appreciate your help / thank you in advance',
                        'usage_explanation' => 'A polite set phrase used when starting a relationship in which you will receive someone\'s help, such as with a host family or a workplace.',
                        'formality' => 'formal',
                        'example_situation' => 'Meeting a host family for the first time.',
                        'sort_order' => 5,
                    ],
                ],
                'insights' => [
                    [
                        'title' => 'Names and titles',
                        'body' => 'Using a family name plus -san is a safe default. First names are often reserved for close friends, and some people prefer a nickname. Ask how someone wants to be addressed instead of guessing.',
                        'sort_order' => 1,
                    ],
                    [
                        'title' => 'A bow is a greeting, not a performance',
                        'body' => 'The depth of a bow varies with setting and relationship. A slight nod is often enough for a first meeting, especially among students. Follow the other person\'s lead rather than trying to copy a precise angle.',
                        'sort_order' => 2,
                    ],
                ],
            ],
            'sapaan-dan-perkenalan-indonesia' => [
                'expressions' => [
                    [
                        'original_text' => 'Selamat siang',
                        'transliteration' => null,
                        'translation' => 'Good midday',
                        'usage_explanation' => 'A greeting used around the middle of the day. It is common from late morning until mid-afternoon.',
                        'formality' => 'neutral',
                        'example_situation' => 'Greeting a teacher or colleague around noon.',
                        'sort_order' => 4,
                    ],
                    [
                        'original_text' => 'Selamat sore',
                        'transliteration' => null,
                        'translation' => 'Good afternoon / good evening',
                        'usage_explanation' => 'A greeting used from mid-afternoon until dark. It is a safe choice when the exact hour is unclear.',
                        'formality' => 'neutral',
                        'example_situation' => 'Greeting a neighbour in the late afternoon.',
                        'sort_order' => 5,
                    ],
                    [
                        'original_text' => 'Selamat malam',
                        'transliteration' => null,
                        'translation' => 'Good evening / good night',
                        'usage_explanation' => 'An evening greeting. Unlike "good night" in English, it can also be used when meeting someone after dark.',
                        'formality' => 'neutral',
                        'example_situation' => 'Greeting a host family when arriving after dark.',
                        'sort_order' => 6,
                    ],
                    [
                        'original_text' => 'Sampai jumpa',
                        'transliteration' => null,
                        'translation' => 'See you',
                        'usage_explanation' => 'A friendly goodbye for a future meeting. "Sampai jumpa lagi" adds emphasis.',
                        'formality' => 'neutral',
                        'example_situation' => 'Saying goodbye to a classmate after school.',
                        'sort_order' => 7,
                    ],
                    [
                        'original_text' => 'Senang berkenalan dengan Anda',
                        'transliteration' => null,
                        'translation' => 'Nice to meet you',
                        'usage_explanation' => 'A polite first-meeting phrase. With peers, "Senang kenal" is more natural.',
                        'formality' => 'formal',
                        'example_situation' => 'Being introduced to a teacher or a family friend.',
                        'sort_order' => 8,
                    ],
                ],
                'insights' => [
                    [
                        'title' => 'Time-of-day greetings are flexible',
                        'body' => 'Selamat pagi, siang, sore, and malam roughly follow the clock, but the boundaries can shift with daylight and local habit. If you are unsure, "Selamat siang" or "Halo" is usually safe during the day.',
                        'sort_order' => 2,
                    ],
                    [
                        'title' => 'Goodbyes can be warm and brief',
                        'body' => 'Sampai jumpa, dadah, and permisi dulu are all common ways to leave. The right choice depends on how close you are to the person and how formal the setting is.',
                        'sort_order' => 3,
                    ],
                ],
            ],
        ];
    }
}
