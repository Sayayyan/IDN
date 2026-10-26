<?php

namespace Database\Seeders;

/**
 * Curated reading content for the two required Korea/UK materials.
 *
 * The original lessons only carried a one-sentence legacy paragraph. These
 * sections replace that paragraph with a beginner-friendly reading path while
 * keeping the existing expressions, insights, practices, scenarios, and quiz.
 * Keys are exact English source strings; Indonesian copy lives in
 * frontend/src/lib/content-id-extra.ts.
 */
class KoreaUkRequiredContent
{
    /** @return array<string, array{summary:string, intro:string, estimated_minutes:int, sections:array<int, array{type:string, title:string, content:string}>}> */
    public static function all(): array
    {
        return [
            'greetings-honorifics' => [
                'summary' => 'Learn how Korean greetings change with age, relationship, and situation, and how to start politely.',
                'intro' => 'Korean changes with age, relationship, and situation. Start with a polite greeting, then adjust as you learn how people speak to each other.',
                'estimated_minutes' => 5,
                'sections' => [
                    [
                        'type' => 'text',
                        'title' => 'Why respectful language matters',
                        'content' => 'Korean has different ways of speaking depending on who you are talking to. The same idea can sound polite, neutral, or casual. This is often called honorific language: words and endings that show respect. You do not need to master every form at once. A useful first step is to notice that age, relationship, and situation can change the language people choose.',
                    ],
                    [
                        'type' => 'text',
                        'title' => 'Greetings you will hear often',
                        'content' => '안녕하세요 (annyeonghaseyo) is the standard polite greeting. It is a safe choice with teachers, strangers, and people you have just met. 안녕 (annyeong) is casual and is usually used with close friends of a similar age. 처음 뵙겠습니다 (cheoeum boepgesseumnida) is a formal phrase for meeting someone for the first time. 감사합니다 (gamsahamnida) is a polite way to say thank you. When you are unsure, the polite form is usually the safer choice.',
                    ],
                    [
                        'type' => 'text',
                        'title' => 'Age, relationship, and politeness',
                        'content' => 'In many Korean conversations, age and relationship help people decide which speech style to use. A new classmate may ask your age early on, not to be rude, but to work out how to address you. This is a common pattern, not a rule for every person or situation. School, work, clubs, and online spaces can all have their own habits. If you are unsure, start politely and adjust after you hear how others speak.',
                    ],
                    [
                        'type' => 'example',
                        'title' => 'A first meeting at school',
                        'content' => "You meet a new classmate in the hallway.\n\nYou: 안녕하세요. 저는 미나예요. (Annyeonghaseyo. Jeoneun Mina-yeyo.) — Hello. I am Mina.\nClassmate: 안녕하세요. 저는 지훈이에요. (Annyeonghaseyo. Jeoneun Jihun-ieyo.) — Hello. I am Jihun.\n\nA teacher walks in. You say 안녕하세요 again, with a small bow. Later, after you know each other better, you may hear the shorter 안녕 between friends. Notice how the same greeting changes with the situation.",
                    ],
                    [
                        'type' => 'key_takeaway',
                        'title' => 'Start polite, then adjust',
                        'content' => 'Use 안녕하세요 as your default greeting. Listen for how others address you, and ask if you are unsure. Respectful language is not about being perfect. It is about showing that you are paying attention to the relationship.',
                    ],
                ],
            ],
            'polite-small-talk' => [
                'summary' => 'Learn how small talk works in the UK, from neutral openers to softened language and everyday examples.',
                'intro' => 'Small talk is a short, friendly conversation about everyday things. It can help people feel comfortable, and it does not need to be deep or long.',
                'estimated_minutes' => 5,
                'sections' => [
                    [
                        'type' => 'text',
                        'title' => 'What small talk does',
                        'content' => 'Small talk is a short, friendly conversation about everyday things. It can help people feel comfortable before a longer conversation begins. In the UK, small talk often happens when people meet, wait, or share a space. It is usually light and easy to join. You do not need a clever answer. A short reply and a question back are often enough.',
                    ],
                    [
                        'type' => 'text',
                        'title' => 'Common small-talk situations',
                        'content' => 'People may make small talk while waiting for a bus, in a queue, at school, at work, or with a neighbour. Common openers include "How are you?", "You alright?", and comments about the weather or the day. A simple reply such as "Not bad, thanks. You?" keeps the conversation going. Small talk can be brief. It does not always need to become a long conversation.',
                    ],
                    [
                        'type' => 'text',
                        'title' => 'Softened and indirect language',
                        'content' => 'Some speakers soften what they say to sound friendly or less direct. "Not bad" can mean "good", and "a bit of a problem" can describe something serious. This is a common tendency, not a rule for everyone. Tone, relationship, and context matter. If you are unsure, ask a short follow-up question instead of guessing. Directness is not rude by itself. It is the situation that shapes how it lands.',
                    ],
                    [
                        'type' => 'example',
                        'title' => 'Waiting for a bus',
                        'content' => "A neighbour stops next to you at the bus stop.\n\nNeighbour: Bit cold today, isn't it?\nYou: Yeah, quite cold. Are you heading into town?\nNeighbour: Just to the shops. You?\nYou: Same. I need a few things for school.\n\nThe conversation is short and relaxed. The weather is one neutral topic here, but it is not the only one. You could also ask about the bus, the area, or the day ahead.",
                    ],
                    [
                        'type' => 'key_takeaway',
                        'title' => 'Weather is one option, not a rule',
                        'content' => 'Weather can be a useful, neutral topic for starting a casual conversation. It is not something everyone talks about all the time. Notice what the other person seems comfortable with, keep it light, and let the conversation end naturally.',
                    ],
                ],
            ],
        ];
    }
}
