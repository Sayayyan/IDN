<?php

namespace Database\Seeders;

use App\Models\Journey;
use App\Models\Lesson;
use App\Models\LessonSection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Seeds structured reading materials (Bahan Belajar) for the flagship
 * "Meeting New People" journeys. Cultural copy deliberately avoids absolute
 * statements: "commonly", "in many situations", "can vary".
 */
class LearningMaterialSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedJapanMeeting();
        $this->seedIndonesiaMeeting();
    }

    private function seedJapanMeeting(): void
    {
        $journey = Journey::where('slug', 'meeting-new-people-japan')->first();
        if (! $journey) {
            return;
        }

        $this->material($journey, 1, 'Mengenal Komunikasi di Jepang', 'mengenal-komunikasi-di-jepang', 5, [
            ['text', 'Pengantar', "Communication in Japan is often described as high-context: what is left unsaid can matter as much as what is spoken. This does not mean people are secretive, rather that shared understanding is commonly assumed, especially among people who know each other well.\n\nAs a learner you are not expected to master these patterns immediately. Most people will make allowances for outsiders. What helps is awareness: noticing when a conversation relies on context, and adjusting gradually."],
            ['culture_note', 'Membaca situasi', 'In many situations, silence is comfortable rather than awkward. A pause before answering can signal that a question is being taken seriously. Rushing to fill silence may read as impatient, depending on context.'],
            ['text', 'Bahasa tubuh', 'Body language tends to be reserved. A slight bow often accompanies greetings, and pointing is commonly replaced with an open-handed gesture. Eye contact is frequently softer and shorter than in Western conversation; this is commonly a sign of respect rather than disinterest.'],
            ['key_takeaway', 'Poin utama', 'High-context communication rewards patience and observation. Listen for what is implied, keep your body language calm, and remember that in many situations less is more.'],
        ]);

        $this->material($journey, 2, 'Sapaan dan Perkenalan', 'sapaan-dan-perkenalan', 6, [
            ['text', 'Pengantar', 'Greetings set the tone for every relationship. The greeting you choose commonly signals how formal the interaction is, so it is worth learning a small set of reliable phrases before relying on improvisation.'],
            ['example', 'Sapaan yang sering dipakai', 'Konnichiwa works as a daytime greeting in most everyday situations. Ohayou gozaimasu is the polite morning form. Hajimemashite is used specifically the first time you meet someone, followed by your introduction.'],
            ['tip', 'Urutan perkenalan', 'A common self-introduction pattern: name, affiliation, then yoroshiku onegaishimasu to close. For example: "Watashi wa Sofian desu. Indonesia kara kimashita. Yoroshiku onegaishimasu." The closing phrase politely asks for goodwill as the relationship begins, and has no direct English equivalent.'],
            ['culture_note', 'Nama dan jabatan', "Using someone's family name plus a title such as -san is the safe default in most situations. First names are commonly reserved for close friends, and switching to them usually happens only when invited."],
            ['key_takeaway', 'Poin utama', 'Match your greeting to the time of day and the setting. When unsure, the more formal option is commonly the safer choice, and yoroshiku onegaishimasu is the polite way to close a first introduction.'],
        ]);

        $this->material($journey, 3, 'Formalitas dan Hierarki', 'formalitas-dan-hierarki', 6, [
            ['text', 'Pengantar', 'Japanese has built-in registers: the same sentence changes shape depending on who is listening. You do not need perfect grammar to show respect, but recognizing which register a conversation uses will help you follow along and respond appropriately.'],
            ['text', 'Tingkat formalitas', 'Speech can range from casual (friends, family) to polite -desu/-masu forms (most everyday interactions) to keigo, the honorific language used in formal service and business settings. As a visitor, polite -desu/-masu form covers nearly every situation you will encounter.'],
            ['culture_note', 'Hierarki dan konteks', 'Seniority and role commonly shape expectations. A classmate, a teacher, and a shop assistant may each hear a different version of the same sentence from you. This is not about flattery; it is a shared map of the relationship. In many situations the safest strategy is to start polite and let the other person set the informal tone.'],
            ['warning', 'Yang sebaiknya dihindari', 'Being overly casual too early can come across as presumptuous, and mixed registers in one sentence can confuse the listener. If someone offers a more casual style, mirroring it is usually welcome.'],
            ['key_takeaway', 'Poin utama', 'Politeness is contextual, not fixed. Start formal, observe how the other person speaks, and adjust. That adjustment itself communicates respect.'],
        ]);

        $this->material($journey, 4, 'Etika Saat Bertemu Orang Baru', 'etika-saat-bertemu-orang-baru', 5, [
            ['text', 'Pengantar', 'Etiquette around first meetings is mostly about small, learnable signals: how you greet, where you look, how you exchange items, and when you speak.'],
            ['text', 'Sapaan dan membungkuk', "A light bow commonly accompanies a greeting; the depth depends on formality and setting. In casual student contexts a nod is often enough. A handshake may be offered to visitors, and following the other person's lead is always acceptable."],
            ['example', 'Pertukaran kartu nama', 'In business settings, cards are given and received with both hands, and a brief moment is taken to read the card rather than pocketing it immediately. Students rarely exchange cards, but the underlying principle of treating the exchange with care applies broadly.'],
            ['culture_note', 'Topik pembuka yang aman', 'Safe opening topics commonly include where you are from, how long you have been in Japan, and light questions about the shared setting. Personal questions about income or relationships are usually avoided in first meetings, though curiosity about your home country is often genuinely welcomed.'],
            ['key_takeaway', 'Poin utama', "Small gestures carry weight: a light bow, two hands, a measured pace. When unsure, mirror the other person's formality and let the conversation develop gradually."],
        ]);
    }

    private function seedIndonesiaMeeting(): void
    {
        $journey = Journey::where('slug', 'meeting-new-people-indonesia')->first();
        if (! $journey) {
            return;
        }

        $this->material($journey, 1, 'Mengenal Komunikasi di Indonesia', 'mengenal-komunikasi-di-indonesia', 5, [
            ['text', 'Pengantar', 'Indonesian communication commonly blends warmth with indirectness. A smile is the default social signal: it can express welcome, ease an awkward moment, or gently soften a refusal. Reading which one applies depends heavily on context.'],
            ['culture_note', 'Bahasa yang merendahkan diri', 'In many situations people avoid blunt refusals. "Nanti dulu" (later) or " Insya Allah" can be polite ways of declining without saying no directly. This is intended to protect the mood of the conversation, not to confuse you.'],
            ['text', 'Bahasa Indonesia yang santai', 'Bahasa Indonesia is notably approachable: pronunciation is consistent, and locals frequently appreciate learners trying even a few words. Casual speech among peers uses a relaxed register quite different from formal news or classroom Indonesian.'],
            ['key_takeaway', 'Poin utama', 'Warmth first, precision later. A friendly tone, a smile, and simple greetings carry you further than perfect grammar in most first meetings.'],
        ]);

        $this->material($journey, 2, 'Sapaan dan Perkenalan', 'sapaan-dan-perkenalan-indonesia', 6, [
            ['text', 'Pengantar', 'Greetings vary by time of day (selamat pagi/siang/sore/malam), and the informal "Halo" works widely. What matters more is how you address the person in front of you.'],
            ['tip', 'Pak, Bu, dan Kak', 'Adding Pak (Mr.), Bu (Mrs.), or the neutral Kak before or after a name politely acknowledges seniority or service roles. In many situations this small gesture matters more than the formality of the words themselves.'],
            ['example', 'Perkenalan diri', 'A simple introduction: "Nama saya Sofian, dari Indonesia. Senang berkenalan dengan Anda." Among peers, "Senang kenal!" is the natural casual form. A handshake (salam) commonly follows, sometimes touching the handshake lightly to the chest as a sign of respect for elders.'],
            ['culture_note', 'Salaman dan tangan kanan', 'Greetings are commonly made with the right hand, or both hands for elders. Between same-age friends the salam is light and quick; with older people a slight bow often accompanies it.'],
            ['key_takeaway', 'Poin utama', 'Use time-of-day greetings, add Pak/Bu/Kak when appropriate, and offer the right hand. The expected answer to "Apa kabar?" is simply "Baik", even on a difficult day.'],
        ]);
    }

    /**
     * Create or update a reading material with sections.
     *
     * @param  array<int, array{0:string,1:?string,2:string}>  $sections
     */
    private function material(Journey $journey, int $order, string $title, string $slug, int $minutes, array $sections): void
    {
        $summary = null;
        foreach ($sections as $section) {
            if ($section[0] === 'text') {
                $summary = Str::limit(trim($section[2]), 150);

                break;
            }
        }

        $lesson = Lesson::updateOrCreate(
            ['journey_id' => $journey->id, 'order' => $order],
            [
                'title' => $title,
                'slug' => $slug,
                'content' => null,
                'summary' => $summary,
                'estimated_minutes' => $minutes,
                'is_required' => true,
                'is_published' => true,
            ],
        );

        if (! $lesson->sections()->exists()) {
            foreach ($sections as $i => [$type, $sectionTitle, $content]) {
                LessonSection::create([
                    'lesson_id' => $lesson->id,
                    'type' => $type,
                    'title' => $sectionTitle,
                    'content' => $content,
                    'sort_order' => ($i + 1) * 10,
                ]);
            }
        }
    }
}
