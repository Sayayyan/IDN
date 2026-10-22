<?php

namespace Database\Seeders;

/**
 * Canonical learning-material content.
 *
 * English is the source language for seeded catalog content; the learner UI is
 * bilingual, so the Indonesian copy lives in `frontend/src/lib/content-id.ts`
 * keyed by these exact English strings. Edit both files together.
 *
 * Slugs are stable URL identifiers and are deliberately not translated.
 */
final class LearningMaterialContent
{
    public const JAPAN = 'meeting-new-people-japan';

    public const INDONESIA = 'meeting-new-people-indonesia';

    /**
     * @return array<int, array{
     *     journey: string,
     *     order: int,
     *     slug: string,
     *     title: string,
     *     summary: string,
     *     minutes: int,
     *     sections: array<int, array{0: string, 1: string, 2: string}>
     * }>
     */
    public static function all(): array
    {
        return [
            [
                'journey' => self::JAPAN,
                'order' => 1,
                'slug' => 'mengenal-komunikasi-di-jepang',
                'title' => 'Understanding Communication in Japan',
                'summary' => 'Why context matters in Japanese conversation, and how to read the signals around you.',
                'minutes' => 5,
                'sections' => [
                    ['text', 'Introduction', "Communication in Japan is often described as high-context: what is left unsaid can matter as much as what is spoken. This does not mean people are secretive, rather that shared understanding is commonly assumed, especially among people who know each other well.\n\nAs a learner you are not expected to master these patterns immediately. Most people will make allowances for outsiders. What helps is awareness: noticing when a conversation relies on context, and adjusting gradually."],
                    ['culture_note', 'Reading the situation', 'In many situations, silence is comfortable rather than awkward. A pause before answering can signal that a question is being taken seriously. Rushing to fill silence may read as impatient, depending on context.'],
                    ['text', 'Body language', 'Body language tends to be reserved. A slight bow often accompanies greetings, and pointing is commonly replaced with an open-handed gesture. Eye contact is frequently softer and shorter than in Western conversation; this is commonly a sign of respect rather than disinterest.'],
                    ['key_takeaway', 'Key takeaway', 'High-context communication rewards patience and observation. Listen for what is implied, keep your body language calm, and remember that in many situations less is more.'],
                ],
            ],
            [
                'journey' => self::JAPAN,
                'order' => 2,
                'slug' => 'sapaan-dan-perkenalan',
                'title' => 'Greetings and Introductions',
                'summary' => 'A small set of greetings and one introduction pattern that carry you through most first meetings.',
                'minutes' => 6,
                'sections' => [
                    ['text', 'Introduction', 'Greetings set the tone for every relationship. The greeting you choose commonly signals how formal the interaction is, so it is worth learning a small set of reliable phrases before relying on improvisation.'],
                    ['example', 'Greetings you will hear', 'Konnichiwa works as a daytime greeting in most everyday situations. Ohayou gozaimasu is the polite morning form. Hajimemashite is used specifically the first time you meet someone, followed by your introduction.'],
                    ['tip', 'The order of an introduction', 'A common self-introduction pattern: name, affiliation, then yoroshiku onegaishimasu to close. For example: "Watashi wa Sofian desu. Indonesia kara kimashita. Yoroshiku onegaishimasu." The closing phrase politely asks for goodwill as the relationship begins, and has no direct English equivalent.'],
                    ['culture_note', 'Names and titles', "Using someone's family name plus a title such as -san is the safe default in most situations. First names are commonly reserved for close friends, and switching to them usually happens only when invited."],
                    ['key_takeaway', 'Key takeaway', 'Match your greeting to the time of day and the setting. When unsure, the more formal option is commonly the safer choice, and yoroshiku onegaishimasu is the polite way to close a first introduction.'],
                ],
            ],
            [
                'journey' => self::JAPAN,
                'order' => 3,
                'slug' => 'formalitas-dan-hierarki',
                'title' => 'Formality and Hierarchy',
                'summary' => 'How Japanese registers work, and a simple strategy for choosing the right level of politeness.',
                'minutes' => 6,
                'sections' => [
                    ['text', 'Introduction', 'Japanese has built-in registers: the same sentence changes shape depending on who is listening. You do not need perfect grammar to show respect, but recognizing which register a conversation uses will help you follow along and respond appropriately.'],
                    ['text', 'Levels of formality', 'Speech can range from casual (friends, family) to polite -desu/-masu forms (most everyday interactions) to keigo, the honorific language used in formal service and business settings. As a visitor, polite -desu/-masu form covers nearly every situation you will encounter.'],
                    ['culture_note', 'Hierarchy and context', 'Seniority and role commonly shape expectations. A classmate, a teacher, and a shop assistant may each hear a different version of the same sentence from you. This is not about flattery; it is a shared map of the relationship. In many situations the safest strategy is to start polite and let the other person set the informal tone.'],
                    ['warning', 'What to avoid', 'Being overly casual too early can come across as presumptuous, and mixed registers in one sentence can confuse the listener. If someone offers a more casual style, mirroring it is usually welcome.'],
                    ['key_takeaway', 'Key takeaway', 'Politeness is contextual, not fixed. Start formal, observe how the other person speaks, and adjust. That adjustment itself communicates respect.'],
                ],
            ],
            [
                'journey' => self::JAPAN,
                'order' => 4,
                'slug' => 'etika-saat-bertemu-orang-baru',
                'title' => 'Etiquette for Meeting New People',
                'summary' => 'Small, learnable signals for greetings, introductions, and opening conversations.',
                'minutes' => 5,
                'sections' => [
                    ['text', 'Introduction', 'Etiquette around first meetings is mostly about small, learnable signals: how you greet, where you look, how you exchange items, and when you speak.'],
                    ['text', 'Greetings and bowing', "A light bow commonly accompanies a greeting; the depth depends on formality and setting. In casual student contexts a nod is often enough. A handshake may be offered to visitors, and following the other person's lead is usually a safe choice."],
                    ['example', 'Exchanging business cards', 'In business settings, cards are given and received with both hands, and a brief moment is taken to read the card rather than pocketing it immediately. Students rarely exchange cards, but the underlying principle of treating the exchange with care applies broadly.'],
                    ['culture_note', 'Safe opening topics', 'Safe opening topics commonly include where you are from, how long you have been in Japan, and light questions about the shared setting. Personal questions about income or relationships are usually avoided in first meetings, though curiosity about your home country is often genuinely welcomed.'],
                    ['key_takeaway', 'Key takeaway', "Small gestures carry weight: a light bow, two hands, a measured pace. When unsure, mirror the other person's formality and let the conversation develop gradually."],
                ],
            ],
            [
                'journey' => self::INDONESIA,
                'order' => 1,
                'slug' => 'mengenal-komunikasi-di-indonesia',
                'title' => 'Understanding Communication in Indonesia',
                'summary' => 'How warmth, indirectness, and a smile shape Indonesian conversation.',
                'minutes' => 5,
                'sections' => [
                    ['text', 'Introduction', 'Indonesian communication commonly blends warmth with indirectness. A smile is the default social signal: it can express welcome, ease an awkward moment, or gently soften a refusal. Reading which one applies depends heavily on context.'],
                    ['culture_note', 'Self-effacing language', 'In many situations people avoid blunt refusals. "Nanti dulu" (later) or "Insya Allah" can be polite ways of declining without saying no directly. This is intended to protect the mood of the conversation, not to confuse you.'],
                    ['text', 'Everyday Indonesian', 'Bahasa Indonesia is notably approachable: pronunciation is consistent, and locals frequently appreciate learners trying even a few words. Casual speech among peers uses a relaxed register quite different from formal news or classroom Indonesian.'],
                    ['key_takeaway', 'Key takeaway', 'Warmth first, precision later. A friendly tone, a smile, and simple greetings carry you further than perfect grammar in most first meetings.'],
                ],
            ],
            [
                'journey' => self::INDONESIA,
                'order' => 2,
                'slug' => 'sapaan-dan-perkenalan-indonesia',
                'title' => 'Greetings and Introductions',
                'summary' => 'Time-of-day greetings, the role of Pak/Bu/Kak, and a simple self-introduction.',
                'minutes' => 6,
                'sections' => [
                    ['text', 'Introduction', 'Greetings vary by time of day (selamat pagi/siang/sore/malam), and the informal "Halo" works widely. What matters more is how you address the person in front of you.'],
                    ['tip', 'Pak, Bu, and Kak', 'Adding Pak (Mr.), Bu (Mrs.), or the neutral Kak before or after a name politely acknowledges seniority or service roles. In many situations this small gesture matters more than the formality of the words themselves.'],
                    ['example', 'Introducing yourself', 'A simple introduction: "Nama saya Sofian, dari Indonesia. Senang berkenalan dengan Anda." Among peers, "Senang kenal!" is the natural casual form. A handshake (salam) commonly follows, sometimes touching the handshake lightly to the chest as a sign of respect for elders.'],
                    ['culture_note', 'Handshakes and the right hand', 'Greetings are commonly made with the right hand, or both hands for elders. Between same-age friends the salam is light and quick; with older people a slight bow often accompanies it.'],
                    ['key_takeaway', 'Key takeaway', 'Use time-of-day greetings, add Pak/Bu/Kak when appropriate, and offer the right hand. A greeting like "Apa kabar?" can be both a warm opener and a real question, and the reply can be adjusted to the situation rather than being fixed.'],
                ],
            ],
        ];
    }

    /** @return array<string, string> slug => seeded material title */
    public static function titlesBySlug(): array
    {
        $titles = [];

        foreach (self::all() as $material) {
            $titles[$material['slug']] = $material['title'];
        }

        return $titles;
    }
}
