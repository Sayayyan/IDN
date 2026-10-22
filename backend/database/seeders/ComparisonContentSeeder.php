<?php

namespace Database\Seeders;

use App\Models\ComparisonEntry;
use App\Models\ComparisonTopic;
use App\Models\Journey;
use App\Models\Lesson;
use Illuminate\Database\Seeder;

class ComparisonContentSeeder extends Seeder
{
    public function run(): void
    {
        $japan = Journey::where('slug', 'meeting-new-people-japan')->where('is_published', true)
            ->whereHas('country', fn ($query) => $query->where('slug', 'japan')->where('is_published', true))
            ->with(['lessons' => fn ($query) => $query->where('is_published', true)->orderBy('id')])->first();
        $indonesia = Journey::where('slug', 'meeting-new-people-indonesia')->where('is_published', true)
            ->whereHas('country', fn ($query) => $query->where('slug', 'indonesia')->where('is_published', true))
            ->with(['lessons' => fn ($query) => $query->where('is_published', true)->orderBy('id')])->first();

        if (! $japan || ! $indonesia) {
            return;
        }

        // Backfill derives slugs from titles, so Indonesia's shared title may gain a numeric suffix.
        $indonesianGreeting = $indonesia->lessons->firstWhere('slug', 'sapaan-dan-perkenalan-indonesia')
            ?? $indonesia->lessons->first(fn (Lesson $lesson) => preg_match('/^sapaan-dan-perkenalan(?:-[0-9]+)?$/', $lesson->slug ?? '') === 1);
        if (! $indonesianGreeting) {
            return;
        }

        $topics = [
            [
                'slug' => 'student-introductions',
                'title' => 'Introducing yourself as a student',
                'title_id' => 'Memperkenalkan diri sebagai pelajar',
                'lesson_slug' => 'sapaan-dan-perkenalan',
                'japan' => [
                    'content' => 'In this first-day student introduction scenario, try "Hajimemashite", give your name and where you are from, then close with "Yoroshiku onegaishimasu". This offers a polite starting point while you learn how the class introduces itself.',
                    'content_id' => 'Dalam skenario perkenalan pelajar pada hari pertama ini, cobalah "Hajimemashite", sebutkan nama dan asal, lalu tutup dengan "Yoroshiku onegaishimasu". Ini menjadi pembuka yang sopan sambil mengamati cara teman sekelas memperkenalkan diri.',
                    'context_note' => 'A classroom introduction is not a script for every Japanese person. A teacher-led round, an exchange club, and a chat between classmates may use different levels of detail and formality; follow the host and ask how someone wishes to be addressed.',
                    'context_note_id' => 'Perkenalan di kelas bukan naskah untuk semua orang Jepang. Sesi yang dipandu guru, klub pertukaran, dan obrolan antarteman dapat berbeda dalam detail dan formalitas; ikuti arahan tuan rumah dan tanyakan panggilan yang disukai.',
                ],
                'indonesia' => [
                    'content' => 'In this first-day student introduction scenario, start with "Selamat pagi" or "Halo", then "Nama saya ..." and a short detail about yourself. "Senang berkenalan" can close the introduction; classmates may invite a more relaxed "Senang kenal!".',
                    'content_id' => 'Dalam skenario perkenalan pelajar pada hari pertama ini, mulailah dengan "Selamat pagi" atau "Halo", lalu "Nama saya ..." dan sedikit informasi tentang diri. "Senang berkenalan" dapat menutup perkenalan; teman sebaya mungkin mengajak memakai "Senang kenal!" yang lebih santai.',
                    'context_note' => 'This is one classroom example, not a rule for all Indonesians. Region, language, school setting, and personal preference shape greetings. Ask what name or nickname a classmate prefers rather than assuming everyone uses the same style.',
                    'context_note_id' => 'Ini contoh di kelas, bukan aturan bagi semua orang Indonesia. Daerah, bahasa, lingkungan sekolah, dan pilihan pribadi memengaruhi sapaan. Tanyakan nama atau panggilan yang disukai teman, alih-alih menganggap semua orang memakai gaya yang sama.',
                ],
            ],
            [
                'slug' => 'student-formality',
                'title' => 'Choosing formality in a new class',
                'title_id' => 'Memilih tingkat formalitas di kelas baru',
                'lesson_slug' => 'formalitas-dan-hierarki',
                'japan' => [
                    'content' => 'For this student introduction scenario, polite -desu/-masu speech is a useful starting point with an unfamiliar teacher or classmate. Listen for how people address one another; a classmate may invite a more casual style as you get acquainted.',
                    'content_id' => 'Untuk skenario perkenalan pelajar ini, bentuk sopan -desu/-masu dapat menjadi awal saat berbicara dengan guru atau teman yang belum dikenal. Dengarkan cara mereka saling menyapa; teman sebaya mungkin mengajak memakai gaya lebih santai setelah saling mengenal.',
                    'context_note' => 'Formality depends on the relationship and activity, not nationality alone. A presentation and a club break can sound different. You do not need advanced honorific language for this exercise; if unsure, ask what wording fits the setting.',
                    'context_note_id' => 'Formalitas bergantung pada hubungan dan kegiatan, bukan hanya kebangsaan. Presentasi dan waktu istirahat klub dapat memakai gaya berbeda. Latihan ini tidak menuntut bahasa hormat tingkat lanjut; jika ragu, tanyakan ungkapan yang cocok untuk situasinya.',
                ],
                'indonesia' => [
                    'content' => 'For this student introduction scenario, use a clear, polite greeting with the teacher and listen for the form of address used in class, such as Pak or Bu. With classmates, names or invited nicknames may fit better; do not add a title automatically to every peer.',
                    'content_id' => 'Untuk skenario perkenalan pelajar ini, gunakan sapaan yang jelas dan sopan kepada guru serta perhatikan panggilan yang dipakai di kelas, misalnya Pak atau Bu. Kepada teman, nama atau panggilan yang disepakati mungkin lebih sesuai; tidak semua teman sebaya perlu diberi sapaan gelar.',
                    'context_note' => 'Titles and casual language vary across regions, schools, ages, and individual preferences. Kak may suit some interactions but is not a universal classroom title. Ask how the person wants to be addressed and adjust rather than ranking people by appearance.',
                    'context_note_id' => 'Sapaan dan bahasa santai berbeda menurut daerah, sekolah, usia, serta pilihan pribadi. Kak cocok dalam sebagian interaksi, tetapi bukan sapaan universal di kelas. Tanyakan panggilan yang diinginkan dan sesuaikan, bukan menilai kedudukan seseorang dari penampilannya.',
                ],
            ],
            [
                'slug' => 'student-personal-space',
                'title' => 'Greeting gestures and personal space',
                'title_id' => 'Gestur sapaan dan ruang pribadi',
                'lesson_slug' => 'etika-saat-bertemu-orang-baru',
                'japan' => [
                    'content' => 'In this student introduction scenario, a small nod or light bow can accompany your greeting without initiating physical contact. If someone offers a handshake, respond only if comfortable. Leave room for the other person and follow the classroom activity rather than trying to copy a precise bow.',
                    'content_id' => 'Dalam skenario perkenalan pelajar ini, anggukan kecil atau membungkuk ringan dapat menyertai sapaan tanpa memulai sentuhan. Jika seseorang menawarkan jabat tangan, tanggapi hanya jika nyaman. Beri ruang bagi lawan bicara dan ikuti kegiatan kelas, bukan berusaha meniru sudut membungkuk tertentu.',
                    'context_note' => 'This exercise adapts the material on first-meeting gestures; it does not prescribe a national distance or require a bow. Accessibility, comfort, familiarity, and the host setting matter. A spoken greeting is enough when touch or a gesture is unwelcome.',
                    'context_note_id' => 'Latihan ini mengadaptasi materi gestur saat pertemuan pertama; tidak menetapkan jarak berdasarkan kebangsaan atau mewajibkan membungkuk. Aksesibilitas, kenyamanan, kedekatan, dan situasi tuan rumah perlu diperhatikan. Sapaan lisan cukup jika sentuhan atau gestur tidak diinginkan.',
                ],
                'indonesia' => [
                    'content' => 'In this student introduction scenario, a spoken greeting and smile can begin the exchange. The material describes a light salam or handshake in some meetings, often using the right hand, but do not assume a new classmate wants contact. Wait for a cue or ask; a nod and greeting are alternatives.',
                    'content_id' => 'Dalam skenario perkenalan pelajar ini, sapaan lisan dan senyum dapat membuka percakapan. Materi menjelaskan salam atau jabat tangan ringan dalam sebagian pertemuan, sering memakai tangan kanan, tetapi jangan menganggap teman baru menginginkan sentuhan. Tunggu isyarat atau tanyakan; anggukan dan sapaan menjadi alternatif.',
                    'context_note' => 'This is not a rule that Indonesians always shake hands or stand closer. Religious practice, region, gender preferences, accessibility, and personal comfort can change the greeting. Respect a declined handshake without asking someone to justify it.',
                    'context_note_id' => 'Ini bukan aturan bahwa orang Indonesia selalu berjabat tangan atau berdiri lebih dekat. Praktik keagamaan, daerah, pilihan terkait gender, aksesibilitas, dan kenyamanan pribadi dapat memengaruhi sapaan. Hormati penolakan jabat tangan tanpa meminta seseorang menjelaskannya.',
                ],
            ],
        ];

        foreach ($topics as $index => $definition) {
            $japaneseLesson = $japan->lessons->firstWhere('slug', $definition['lesson_slug']);
            if (! $japaneseLesson) {
                continue;
            }

            $topic = ComparisonTopic::firstOrCreate(['slug' => $definition['slug']], [
                'title' => $definition['title'],
                'title_id' => $definition['title_id'],
                'sort_order' => ($index + 1) * 10,
                'is_published' => true,
            ]);

            foreach (['japan' => $japaneseLesson, 'indonesia' => $indonesianGreeting] as $country => $lesson) {
                $journey = $country === 'japan' ? $japan : $indonesia;
                ComparisonEntry::firstOrCreate(['topic_id' => $topic->id, 'country_id' => $journey->country_id], [
                    ...$definition[$country],
                    'source_note' => 'CultureBridge learning materials: '.$journey->title.' — '.$lesson->title.'. Student introduction exercise adapted from this material; not an external citation or a universal cultural rule.',
                    'related_lesson_id' => $lesson->id,
                    'is_published' => true,
                ]);
            }
        }
    }
}
