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
        $southKorea = Journey::where('slug', 'school-social-life-south-korea')->where('is_published', true)
            ->whereHas('country', fn ($query) => $query->where('slug', 'south-korea')->where('is_published', true))
            ->with(['lessons' => fn ($query) => $query->where('is_published', true)->orderBy('id')])->first();
        $unitedKingdom = Journey::where('slug', 'everyday-communication-united-kingdom')->where('is_published', true)
            ->whereHas('country', fn ($query) => $query->where('slug', 'united-kingdom')->where('is_published', true))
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
                    'context_note' => 'A classroom introduction is not a script for every Japanese person. A teacher-led round, an exchange club, and a chat between classmates may use different levels of detail and formality. Follow the host and ask how someone wishes to be addressed.',
                    'context_note_id' => 'Perkenalan di kelas bukan naskah untuk semua orang Jepang. Sesi yang dipandu guru, klub pertukaran, dan obrolan antarteman dapat berbeda dalam detail dan formalitas. Ikuti arahan tuan rumah dan tanyakan panggilan yang disukai.',
                ],
                'indonesia' => [
                    'content' => 'In this first-day student introduction scenario, start with "Selamat pagi" or "Halo", then "Nama saya ..." and a short detail about yourself. "Senang berkenalan" can close the introduction. Classmates may invite a more relaxed "Senang kenal!".',
                    'content_id' => 'Dalam skenario perkenalan pelajar pada hari pertama ini, mulailah dengan "Selamat pagi" atau "Halo", lalu "Nama saya ..." dan sedikit informasi tentang diri. "Senang berkenalan" dapat menutup perkenalan. Teman sebaya mungkin mengajak memakai "Senang kenal!" yang lebih santai.',
                    'context_note' => 'This is one classroom example, not a rule for all Indonesians. Region, language, school setting, and personal preference shape greetings. Ask what name or nickname a classmate prefers rather than assuming everyone uses the same style.',
                    'context_note_id' => 'Ini contoh di kelas, bukan aturan bagi semua orang Indonesia. Daerah, bahasa, lingkungan sekolah, dan pilihan pribadi memengaruhi sapaan. Tanyakan nama atau panggilan yang disukai teman, alih-alih menganggap semua orang memakai gaya yang sama.',
                ],
                'south-korea' => [
                    'content' => 'In a first-day student introduction, 안녕하세요 (annyeonghaseyo) is a safe polite opening. Give your name, and you may hear questions about age or school year as classmates work out how to address you. This is a common pattern, not a requirement. Follow the teacher\'s lead and ask how someone prefers to be called.',
                    'content_id' => 'Dalam perkenalan pelajar pada hari pertama, 안녕하세요 (annyeonghaseyo) adalah pembuka sopan yang aman. Sebutkan namamu, dan kamu mungkin mendengar pertanyaan tentang usia atau tingkat kelas saat teman-teman menentukan cara menyapamu. Ini pola yang umum, bukan keharusan. Ikuti arahan guru dan tanyakan panggilan yang disukai.',
                    'context_note' => 'Korean introductions can vary by school, club, and online setting. Age and year group often shape speech style, but individual and regional differences exist. Do not assume every classmate will ask the same questions or use the same level of formality.',
                    'context_note_id' => 'Perkenalan di Korea dapat berbeda menurut sekolah, klub, dan ruang online. Usia dan tingkat kelas sering memengaruhi gaya bicara, tetapi ada perbedaan antarindividu dan daerah. Jangan menganggap setiap teman sekelas akan menanyakan hal yang sama atau memakai tingkat formalitas yang sama.',
                ],
                'united-kingdom' => [
                    'content' => 'In a first-day student introduction, a simple "Hello, I\'m ..." or "Hi, I\'m ..." is usually enough. You might add where you are from or what you are studying. A short "Nice to meet you" works in many situations. The class may be informal, so mirror the tone rather than using a long formal script.',
                    'content_id' => 'Dalam perkenalan pelajar pada hari pertama, "Hello, I\'m ..." atau "Hi, I\'m ..." biasanya sudah cukup. Kamu bisa menambahkan asal atau jurusanmu. "Nice to meet you" yang singkat cocok dalam banyak situasi. Suasana kelas mungkin santai, jadi ikuti nadanya daripada memakai naskah formal yang panjang.',
                    'context_note' => 'UK classrooms vary widely. Some introductions are led by the teacher, others are casual chats. Region, school culture, and the situation shape how much detail people share. Ask if you are unsure.',
                    'context_note_id' => 'Suasana kelas di Inggris sangat beragam. Sebagian perkenalan dipandu guru, sebagian lagi berupa obrolan santai. Daerah, budaya sekolah, dan situasi memengaruhi seberapa banyak detail yang dibagikan. Bertanyalah jika kamu ragu.',
                ],
            ],
            [
                'slug' => 'student-formality',
                'title' => 'Choosing formality in a new class',
                'title_id' => 'Memilih tingkat formalitas di kelas baru',
                'lesson_slug' => 'formalitas-dan-hierarki',
                'japan' => [
                    'content' => 'For this student introduction scenario, polite -desu/-masu speech is a useful starting point with an unfamiliar teacher or classmate. Listen for how people address one another. A classmate may invite a more casual style as you get acquainted.',
                    'content_id' => 'Untuk skenario perkenalan pelajar ini, bentuk sopan -desu/-masu dapat menjadi awal saat berbicara dengan guru atau teman yang belum dikenal. Dengarkan cara mereka saling menyapa. Teman sebaya mungkin mengajak memakai gaya lebih santai setelah saling mengenal.',
                    'context_note' => 'Formality depends on the relationship and activity, not nationality alone. A presentation and a club break can sound different. You do not need advanced honorific language for this exercise. If unsure, ask what wording fits the setting.',
                    'context_note_id' => 'Formalitas bergantung pada hubungan dan kegiatan, bukan hanya kebangsaan. Presentasi dan waktu istirahat klub dapat memakai gaya berbeda. Latihan ini tidak menuntut bahasa hormat tingkat lanjut. Jika ragu, tanyakan ungkapan yang cocok untuk situasinya.',
                ],
                'indonesia' => [
                    'content' => 'For this student introduction scenario, use a clear, polite greeting with the teacher and listen for the form of address used in class, such as Pak or Bu. With classmates, names or invited nicknames may fit better. Do not add a title automatically to every peer.',
                    'content_id' => 'Untuk skenario perkenalan pelajar ini, gunakan sapaan yang jelas dan sopan kepada guru serta perhatikan panggilan yang dipakai di kelas, misalnya Pak atau Bu. Kepada teman, nama atau panggilan yang disepakati mungkin lebih sesuai. Tidak semua teman sebaya perlu diberi sapaan gelar.',
                    'context_note' => 'Titles and casual language vary across regions, schools, ages, and individual preferences. Kak may suit some interactions but is not a universal classroom title. Ask how the person wants to be addressed and adjust rather than ranking people by appearance.',
                    'context_note_id' => 'Sapaan dan bahasa santai berbeda menurut daerah, sekolah, usia, serta pilihan pribadi. Kak cocok dalam sebagian interaksi, tetapi bukan sapaan universal di kelas. Tanyakan panggilan yang diinginkan dan sesuaikan, bukan menilai kedudukan seseorang dari penampilannya.',
                ],
                'south-korea' => [
                    'content' => 'For a new class, polite speech is a useful default with teachers and classmates you do not know well. Listen for the endings others use and adjust gradually. A classmate may invite a more casual style once you are better acquainted.',
                    'content_id' => 'Di kelas baru, bentuk sopan adalah pilihan awal yang berguna kepada guru dan teman yang belum kamu kenal baik. Dengarkan akhiran yang dipakai orang lain dan sesuaikan secara bertahap. Teman sekelas mungkin mengajak memakai gaya lebih santai setelah kalian lebih akrab.',
                    'context_note' => 'Formality depends on relationship, setting, and activity. A presentation, a club meeting, and a conversation between close friends can sound different. Asking which style fits the class is better than guessing from nationality alone.',
                    'context_note_id' => 'Tingkat formalitas bergantung pada hubungan, situasi, dan kegiatan. Presentasi, rapat klub, dan obrolan antar teman dekat bisa terdengar berbeda. Menanyakan gaya yang cocok untuk kelas lebih baik daripada menebak hanya dari kebangsaan.',
                ],
                'united-kingdom' => [
                    'content' => 'For a new class, "Could I ...?" or "Would you mind ...?" can soften a request. Direct statements are not automatically rude, but adding a short softener can sound more polite in some situations. Listen to how the teacher and classmates speak and adjust.',
                    'content_id' => 'Di kelas baru, "Could I ...?" atau "Would you mind ...?" dapat memperhalus permintaan. Ucapan langsung juga bisa sopan, tetapi menambahkan perhalus singkat bisa terdengar lebih sopan dalam beberapa situasi. Dengarkan cara guru dan teman sekelas berbicara, lalu sesuaikan.',
                    'context_note' => 'Politeness is contextual, not a national rule. A group project, a formal presentation, and a chat with a friend may call for different levels of directness. Tone and relationship matter.',
                    'context_note_id' => 'Kesopanan bergantung pada konteks, bukan aturan berdasarkan kebangsaan. Proyek kelompok, presentasi formal, dan obrolan dengan teman bisa membutuhkan tingkat kelangsungan yang berbeda. Nada dan hubungan itu penting.',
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
                    'context_note' => 'This exercise adapts the material on first-meeting gestures. It does not prescribe a national distance or require a bow. Accessibility, comfort, familiarity, and the host setting matter. A spoken greeting is enough when touch or a gesture is unwelcome.',
                    'context_note_id' => 'Latihan ini mengadaptasi materi gestur saat pertemuan pertama. Tidak menetapkan jarak berdasarkan kebangsaan atau mewajibkan membungkuk. Aksesibilitas, kenyamanan, kedekatan, dan situasi tuan rumah perlu diperhatikan. Sapaan lisan cukup jika sentuhan atau gestur tidak diinginkan.',
                ],
                'indonesia' => [
                    'content' => 'In this student introduction scenario, a spoken greeting and smile can begin the exchange. The material describes a light salam or handshake in some meetings, often using the right hand, but do not assume a new classmate wants contact. Wait for a cue or ask. A nod and greeting are alternatives.',
                    'content_id' => 'Dalam skenario perkenalan pelajar ini, sapaan lisan dan senyum dapat membuka percakapan. Materi menjelaskan salam atau jabat tangan ringan dalam sebagian pertemuan, sering memakai tangan kanan, tetapi jangan menganggap teman baru menginginkan sentuhan. Tunggu isyarat atau tanyakan. Anggukan dan sapaan menjadi alternatif.',
                    'context_note' => 'This is not a rule that Indonesians always shake hands or stand closer. Religious practice, region, gender preferences, accessibility, and personal comfort can change the greeting. Respect a declined handshake without asking someone to justify it.',
                    'context_note_id' => 'Ini bukan aturan bahwa orang Indonesia selalu berjabat tangan atau berdiri lebih dekat. Praktik keagamaan, daerah, pilihan terkait gender, aksesibilitas, dan kenyamanan pribadi dapat memengaruhi sapaan. Hormati penolakan jabat tangan tanpa meminta seseorang menjelaskannya.',
                ],
                'south-korea' => [
                    'content' => 'A small bow or nod can accompany a greeting. Handshakes may happen in some formal or introduction settings, but do not assume a new classmate wants physical contact. Offer space and follow the other person\'s cue.',
                    'content_id' => 'Anggukan atau membungkuk sedikit dapat menyertai sapaan. Jabat tangan mungkin terjadi dalam beberapa situasi formal atau perkenalan, tetapi jangan menganggap teman baru ingin bersentuhan. Beri ruang dan ikuti isyarat orang lain.',
                    'context_note' => 'Greeting gestures vary by setting, generation, and comfort. A spoken greeting is enough when touch is unwelcome. Accessibility and personal boundaries matter more than copying an exact gesture.',
                    'context_note_id' => 'Gestur sapaan berbeda menurut situasi, generasi, dan kenyamanan. Sapaan lisan sudah cukup jika sentuhan tidak diinginkan. Aksesibilitas dan batas pribadi lebih penting daripada meniru gestur secara persis.',
                ],
                'united-kingdom' => [
                    'content' => 'A handshake may be offered in some formal introductions, but it is not required in every classroom. A smile, a nod, or a spoken hello can be enough. Follow the other person\'s cue and give space. Do not assume physical contact is welcome.',
                    'content_id' => 'Jabat tangan mungkin ditawarkan dalam beberapa perkenalan formal, tetapi tidak diwajibkan di setiap kelas. Senyum, anggukan, atau sapaan lisan sudah cukup. Ikuti isyarat orang lain dan beri ruang. Jangan menganggap sentuhan fisik selalu diterima.',
                    'context_note' => 'Greeting habits differ across the UK and between individuals. Some people are comfortable with a handshake, others prefer no contact. Respect a declined handshake and use a verbal greeting instead.',
                    'context_note_id' => 'Kebiasaan menyapa berbeda di seluruh Inggris dan antarindividu. Sebagian orang nyaman berjabat tangan, sebagian lagi memilih tanpa sentuhan. Hormati penolakan jabat tangan dan gunakan sapaan lisan.',
                ],
            ],
        ];

        $journeysByCountry = [
            'japan' => $japan,
            'indonesia' => $indonesia,
            'south-korea' => $southKorea,
            'united-kingdom' => $unitedKingdom,
        ];

        foreach ($topics as $index => $definition) {
            $lessonsByCountry = [
                'japan' => $japan->lessons->firstWhere('slug', $definition['lesson_slug']),
                'indonesia' => $indonesianGreeting,
                'south-korea' => $southKorea?->lessons->firstWhere('slug', 'greetings-honorifics'),
                'united-kingdom' => $unitedKingdom?->lessons->firstWhere('slug', 'polite-small-talk'),
            ];

            if (! $lessonsByCountry['japan']) {
                continue;
            }

            $topic = ComparisonTopic::firstOrCreate(['slug' => $definition['slug']], [
                'title' => $definition['title'],
                'title_id' => $definition['title_id'],
                'sort_order' => ($index + 1) * 10,
                'is_published' => true,
            ]);

            foreach ($lessonsByCountry as $country => $lesson) {
                $journey = $journeysByCountry[$country] ?? null;
                if (! $journey || ! $lesson || ! isset($definition[$country])) {
                    continue;
                }

                ComparisonEntry::firstOrCreate(['topic_id' => $topic->id, 'country_id' => $journey->country_id], [
                    ...$definition[$country],
                    'source_note' => 'CultureBridge learning materials: '.$journey->title.' — '.$lesson->title.'. Student introduction exercise adapted from this material. It is not an external citation or a universal cultural rule.',
                    'related_lesson_id' => $lesson->id,
                    'is_published' => true,
                ]);
            }
        }
    }
}
