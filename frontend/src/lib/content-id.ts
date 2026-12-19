import type { Locale } from "./locale";
import { idExtra } from "./content-id-extra";
import { moduleId } from "./content-module-id";
import { idFeeds } from "./content-id-feeds";

/**
 * Indonesian translations for the bundled catalog content (countries,
 * journeys, lessons, scenarios, quizzes, achievements). Keys must match
 * the English source strings exactly; unknown strings fall back unchanged
 * so admin-authored content keeps rendering.
 */
const baseId: Record<string, string> = {
  // -- Countries -----------------------------------------------------------
  Indonesia: "Indonesia",
  Japan: "Jepang",
  "South Korea": "Korea Selatan",
  "United Kingdom": "Britania Raya",
  "An archipelago of over 17,000 islands, Indonesia is home to hundreds of ethnic groups. Communication here often emphasizes harmony, respect for elders, and indirectness in sensitive situations.":
    "Indonesia adalah negara kepulauan dengan lebih dari 17.000 pulau dan ratusan kelompok etnis. Komunikasi di sini sering menekankan keharmonisan, hormat kepada yang lebih tua, dan penyampaian yang tidak langsung dalam situasi sensitif.",
  "Japan blends deep tradition with modern precision. Communication is shaped by formality, hierarchy, and reading between the lines, what is left unsaid often matters as much as what is spoken.":
    "Jepang memadukan tradisi yang kental dengan ketepatan khas masa kini. Komunikasinya dibentuk oleh formalitas, hierarki, dan kemampuan membaca maksud tersirat. Hal yang tidak diucapkan sering sama pentingnya dengan yang diucapkan.",
  "South Korean communication is shaped by age, status, and relationship. Honorifics and titles carry real meaning, and the line between formal and informal speech marks social distance.":
    "Komunikasi Korea Selatan dibentuk oleh usia, status, dan hubungan. Sebutan hormat dan gelar memiliki makna yang nyata, dan batas antara tuturan formal dan informal menandai jarak sosial.",
  "British communication favors politeness, understatement, and humor. Directness is often softened, and what sounds like a small remark may carry strong feeling.":
    "Komunikasi masyarakat Inggris mengutamakan kesopanan, cara bicara yang tidak berlebihan, dan humor. Hal yang langsung sering disampaikan dengan lembut, dan komentar kecil bisa menyimpan perasaan yang kuat.",
  Hospitality: "Keramahan",
  "Respect for elders": "Hormat kepada yang lebih tua",
  "Indirect communication": "Komunikasi tidak langsung",
  "Gotong royong": "Gotong royong",
  Formality: "Formalitas",
  Hierarchy: "Hierarki",
  Indirectness: "Ketidaklangsungan",
  "Group harmony": "Keharmonisan kelompok",
  Honorifics: "Sebutan hormat",
  "Age hierarchy": "Hierarki usia",
  Nunchi: "Nunchi",
  "Social etiquette": "Etika sosial",
  Politeness: "Kesopanan",
  Understatement: "Cara bicara tidak berlebihan",
  Irony: "Ironi",
  "Queueing etiquette": "Etika antre",

  // -- Categories ----------------------------------------------------------
  "First Meeting": "Pertemuan Pertama",
  "Meeting new people for the first time.": "Bertemu orang baru untuk pertama kalinya.",
  "Daily life and interactions at school.": "Kehidupan sehari-hari dan interaksi di sekolah.",
  "Eating, hosting, and table etiquette.": "Makan, menjamu, dan etika meja.",
  "Shopping": "Berbelanja",
  "Buying things and interacting with shop staff.": "Berbelanja dan berinteraksi dengan staf toko.",
  "Visiting a home or hosting a guest.": "Berkunjung ke rumah atau menjamu tamu.",
  "Casual everyday exchanges.": "Percakapan santai sehari-hari.",

  // -- Journeys ------------------------------------------------------------
  "Meeting New People": "Bertemu Orang Baru",
  "Learn how to greet, introduce yourself, and navigate formality when meeting someone new in Japan.":
    "Pelajari cara menyapa, memperkenalkan diri, dan menavigasi formalitas saat bertemu orang baru di Jepang.",
  "Discover how Indonesians greet, the role of smiles, and how to show respect across regions.":
    "Temukan cara orang Indonesia menyapa, peran senyuman, dan cara menunjukkan hormat di berbagai daerah.",
  "School Life": "Kehidupan Sekolah",
  "Navigate everyday interactions in a Japanese school, from morning greetings to speaking with senpai.":
    "Jelajahi interaksi sehari-hari di sekolah Jepang, dari sapaan pagi hingga berbicara dengan senpai.",
  Dining: "Etika Makan",
  "Learn dining etiquette: itadakimasu, chopstick rules, and how to thank your host.":
    "Pelajari etika makan: itadakimasu, aturan sumpit, dan cara berterima kasih kepada tuan rumah.",
  "Visiting Someone": "Bertamu",
  "Learn what to bring, how to enter a home, and how to be a thoughtful guest.":
    "Pelajari apa yang dibawa, cara masuk ke rumah, dan cara menjadi tamu yang perhatian.",
  "School & Social Life": "Sekolah & Kehidupan Sosial",
  "Understand honorifics, the senpai-junior dynamic, and how to address classmates.":
    "Pahami sebutan hormat, dinamika senior-junior, dan cara menyapa teman sekelas.",
  "Everyday Communication": "Komunikasi Sehari-hari",
  "Learn how politeness, understatement, and humor shape everyday British conversation.":
    "Pelajari bagaimana kesopanan, cara bicara yang tidak berlebihan, dan humor membentuk percakapan sehari-hari di Inggris.",

  // -- Lessons (Japan) -----------------------------------------------------
  "Greetings & Self-Introduction": "Sapaan & Perkenalan Diri",
  "In Japan, the way you greet someone sets the tone for the entire relationship. Choose the right greeting based on time of day and formality.":
    "Di Jepang, cara kamu menyapa menentukan nada seluruh hubungan. Pilih sapaan yang tepat berdasarkan waktu dan tingkat formalitas.",
  "Hello / Good afternoon": "Halo / Selamat siang",
  "Standard daytime greeting, safe in most situations.": "Sapaan siang hari yang standar, aman di sebagian besar situasi.",
  "Meeting a classmate or shop staff during the day.": "Bertemu teman sekelas atau staf toko pada siang hari.",
  "Nice to meet you": "Senang bertemu denganmu",
  "Used only the first time you meet someone.": "Hanya digunakan saat pertama kali bertemu seseorang.",
  "Introducing yourself to someone new.": "Memperkenalkan diri kepada orang baru.",
  "Please treat me well / I look forward to our relationship": "Mohon perlakukan saya dengan baik / Saya menantikan hubungan kita",
  "No direct English equivalent. Used after introductions to express goodwill.":
    "Tidak ada padanan langsung dalam bahasa Inggris. Digunakan setelah perkenalan untuk menyampaikan niat baik.",
  "End of a self-introduction.": "Akhir perkenalan diri.",
  "Good morning": "Selamat pagi",
  'Formal morning greeting. Casual form "おはよう" is for close peers.':
    'Sapaan pagi yang formal. Bentuk kasual "おはよう" untuk teman dekat.',
  "Arriving at school or work in the morning.": "Tiba di sekolah atau tempat kerja pada pagi hari.",
  "Excuse me / Sorry": "Permisi / Maaf",
  "Incredibly versatile: apology, attention-getter, or soft thank-you.":
    "Sangat serbaguna: permintaan maaf, penarik perhatian, atau terima kasih yang lembut.",
  "Approaching a stranger to ask for directions.": "Menghampiri orang asing untuk menanyakan arah.",
  "Formality shapes everything": "Formalitas membentuk segalanya",
  "In many situations, the relationship between speakers (age, status, closeness) determines which form of a word to use. When unsure, the more formal option is commonly the safer choice. This is not about being cold, it is about showing respect until closeness is established.":
    "Dalam banyak situasi, hubungan antar penutur (usia, status, kedekatan) menentukan bentuk kata yang digunakan. Jika ragu, pilihan yang lebih formal biasanya lebih aman. Ini bukan berarti bersikap kaku, melainkan menunjukkan hormat sampai kedekatan terjalin.",
  "Yoroshiku onegaishimasu has no equivalent": "Yoroshiku onegaishimasu tidak ada padanannya",
  'This phrase acknowledges that a relationship is beginning and asks for goodwill. Depending on context, it can mean "please take care of me," "let us work well together," or simply "pleased to meet you." It is one of the most culturally loaded phrases in Japanese.':
    'Ungkapan ini mengakui bahwa sebuah hubungan dimulai dan memohon niat baik. Tergantung konteks, bisa berarti "mohon jaga saya," "mari bekerja sama dengan baik," atau sekadar "senang bertemu denganmu." Ini salah satu ungkapan Jepang yang paling sarat budaya.',

  // -- Lessons (Indonesia) --------------------------------------------------
  "Greetings & Introductions": "Sapaan & Perkenalan",
  "Greetings in Indonesia are warm and often informal, yet respect for elders and status remains central. A smile is the default, it can mean welcome, agreement, or even gentle disagreement.":
    "Sapaan di Indonesia hangat dan sering informal, namun hormat kepada yang lebih tua dan status tetap utama. Senyuman adalah hal yang wajar, bisa berarti sambutan, persetujuan, atau bahkan ketidaksetujuan yang lembut.",
  Hello: "Halo",
  "Greeting a peer or someone your own age.": "Menyapa teman sebaya atau orang seusia kamu.",
  "Time-based greeting. Adjust by time of day: siang (midday), sore (late afternoon), malam (evening).":
    "Sapaan berdasarkan waktu. Sesuaikan dengan waktu: siang, sore, malam.",
  // The gloss of the Indonesian expression stays English on purpose: it is the
  // meaning of "Apa kabar?", so translating it back would repeat the expression.
  "A common way to ask after someone, used in many everyday conversations. The response can vary depending on the situation and how close you are to the person.":
    "Cara umum untuk menanyakan kabar seseorang, dipakai dalam banyak percakapan sehari-hari. Responsnya bisa berbeda tergantung situasi dan seberapa dekat kamu dengan orang itu.",
  "A friendly, all-purpose greeting. Common with peers and in informal settings.":
    "Sapaan ramah yang bisa dipakai kapan saja. Umum di antara teman sebaya dan dalam suasana santai.",
  "Meeting a friend, colleague, or acquaintance.": "Bertemu teman, kolega, atau kenalan.",
  "Formal first-meeting phrase. With friends, \"Senang kenal\" is more natural.":
    "Ungkapan formal untuk pertemuan pertama. Dengan teman, \"Senang kenal\" lebih natural.",
  "Being introduced to someone new in a formal setting.": "Diperkenalkan kepada orang baru dalam suasana formal.",
  "Thank you": "Terima kasih",
  'The cornerstone of politeness. Adding "banyak" ("Terima kasih banyak") means "thank you very much".':
    'Landasan kesopanan. Menambah "banyak" ("Terima kasih banyak") berarti "terima kasih banyak".',
  "Receiving a gift, help, or a meal.": "Menerima hadiah, bantuan, atau makanan.",
  "The smile has many meanings": "Senyuman memiliki banyak makna",
  "In Indonesia a smile is not only happiness, it can signal empathy, apology, shyness, or soften a difficult moment. Reading the context matters more than reading the smile itself.":
    "Di Indonesia senyuman bukan hanya kebahagiaan, bisa menandakan empati, permintaan maaf, rasa malu, atau melembutkan momen sulit. Membaca konteks lebih penting daripada membaca senyuman itu sendiri.",
  "Addressing elders respectfully": "Menyapa yang lebih tua dengan hormat",
  "When greeting someone older, it is common to use \"Pak\" (Bapak, for men) or \"Bu\" (Ibu, for women) before their name. This small gesture signals respect for seniority, which is commonly valued across the archipelago.":
    "Saat menyapa orang yang lebih tua, umum menggunakan \"Pak\" (Bapak, untuk laki-laki) atau \"Bu\" (Ibu, untuk perempuan) sebelum nama. Gestur kecil ini menandakan hormat pada senioritas, yang umumnya dihargai di seluruh nusantara.",
  "Showing Respect": "Menunjukkan Hormat",
  "Respect is shown not just in words but in body language, a slight bow of the head, a softer voice, or offering a seat to an elder.":
    "Hormat ditunjukkan tidak hanya dengan kata-kata tetapi juga bahasa tubuh, sedikit menundukkan kepala, suara yang lebih lembut, atau menawarkan tempat duduk kepada yang lebih tua.",
  "Excuse me": "Permisi",
  "Used to get attention politely or to pass through a group of people.":
    "Digunakan untuk menarik perhatian dengan sopan atau melewati sekelompok orang.",
  "Entering a room or walking past someone.": "Memasuki ruangan atau melewati seseorang.",
  "Sorry / excuse me": "Maaf / permisi",
  "A versatile apology and attention-getter, similar to sumimasen in Japanese.":
    "Permintaan maaf dan penarik perhatian yang serbaguna, mirip sumimasen dalam bahasa Jepang.",
  "Bumping into someone or needing to interrupt.": "Menabrak seseorang atau perlu menyela.",
  "You're welcome": "Sama-sama",
  'The standard response to "terima kasih".': 'Respons standar untuk "terima kasih".',
  "After someone thanks you.": "Setelah seseorang berterima kasih kepada kamu.",
  "Gotong royong: mutual help": "Gotong royong: tolong-menolong",
  "The idea of gotong royong, communal mutual assistance, shapes how people offer and accept help. Refusing help can sometimes read as cold. Accepting it gracefully is part of building trust.":
    "Gagasan gotong royong, bantuan timbal balik komunal, membentuk cara orang menawarkan dan menerima bantuan. Menolak bantuan kadang bisa terasa kurang hangat. Menerimanya dengan lapang adalah bagian membangun kepercayaan.",

  // -- Lessons (Korea) ------------------------------------------------------
  "Greetings & Honorifics": "Sapaan & Sebutan Hormat",
  "Korean social hierarchy is reflected in language itself. The verbs and titles you use change based on the listener's age and status, this is the honorific system.":
    "Hierarki sosial Korea tercermin dalam bahasa itu sendiri. Kata kerja dan gelar yang kamu gunakan berubah berdasarkan usia dan status lawan bicara, inilah sistem hormat.",
  "Hello (polite)": "Halo (sopan)",
  "The standard polite greeting. Used with strangers, elders, and in most situations.":
    "Sapaan sopan yang standar. Digunakan dengan orang asing, yang lebih tua, dan di sebagian besar situasi.",
  "Greeting a teacher or someone older.": "Menyapa guru atau orang yang lebih tua.",
  "Hi (casual)": "Hai (santai)",
  "Common between close friends of similar age. With someone older or in a formal setting, the polite form 안녕하세요 is the safer choice.":
    "Umum di antara teman dekat yang seusia. Kepada orang yang lebih tua atau dalam suasana formal, bentuk sopan 안녕하세요 adalah pilihan yang lebih aman.",
  "Greeting a same-age friend.": "Menyapa teman seusia.",
  "Nice to meet you (first time)": "Senang bertemu denganmu (pertama kali)",
  "A formal phrase for first meetings, especially in business or with elders.":
    "Ungkapan formal untuk pertemuan pertama, terutama dalam bisnis atau dengan yang lebih tua.",
  "Being introduced at a first meeting.": "Diperkenalkan pada pertemuan pertama.",
  "Thank you (formal)": "Terima kasih (formal)",
  'The standard formal thank-you. Casual form is "고마워" (gomawo).':
    'Ucapan terima kasih formal yang standar. Bentuk kasualnya "고마워" (gomawo).',
  "Receiving a gift or help from an elder.": "Menerima hadiah atau bantuan dari yang lebih tua.",
  "Age shapes the language": "Usia membentuk bahasa",
  "In Korea, asking someone's age early in a relationship is commonly not considered impolite: it is how people work out which speech level and titles to use. Hierarchy by age shapes much of everyday speech.":
    "Di Korea, menanyakan usia seseorang di awal hubungan umumnya dianggap wajar: begitulah cara orang menentukan tingkat tuturan dan gelar yang digunakan. Hierarki usia membentuk banyak bagian tuturan sehari-hari.",
  "Sunbae and hoobae": "Sunbae dan hoobae",
  "A sunbae (senior) is someone who started before you, at school, work, or a club. A hoobae (junior) came after. The sunbae-hoobae relationship carries expectations of guidance and respect that last for years.":
    "Sunbae (senior) adalah seseorang yang mulai lebih dulu dari kamu, di sekolah, tempat kerja, atau klub. Hoobae (junior) datang setelahnya. Hubungan sunbae-hoobae membawa harapan bimbingan dan hormat yang bertahan bertahun-tahun.",

  // Existing installs may keep the earlier em-dash versions of these notes.
  "In many situations, the relationship between speakers (age, status, closeness) determines which form of a word to use. When unsure, the more formal option is commonly the safer choice. This is not about being cold — it is about showing respect until closeness is established.":
    "Dalam banyak situasi, hubungan antar penutur (usia, status, kedekatan) menentukan bentuk kata yang digunakan. Jika ragu, pilihan yang lebih formal biasanya lebih aman. Ini bukan berarti bersikap kaku, melainkan menunjukkan hormat sampai kedekatan terjalin.",
  "In Indonesia a smile is not only happiness — it can signal empathy, apology, shyness, or soften a difficult moment. Reading the context matters more than reading the smile itself.":
    "Di Indonesia senyuman bukan hanya kebahagiaan, bisa menandakan empati, permintaan maaf, rasa malu, atau melembutkan momen sulit. Membaca konteks lebih penting daripada membaca senyuman itu sendiri.",
  "The idea of gotong royong — communal mutual assistance — shapes how people offer and accept help. Refusing help can sometimes read as cold. Accepting it gracefully is part of building trust.":
    "Gagasan gotong royong, bantuan timbal balik komunal, membentuk cara orang menawarkan dan menerima bantuan. Menolak bantuan kadang bisa terasa kurang hangat. Menerimanya dengan lapang adalah bagian membangun kepercayaan.",
  "In Korea, asking someone's age early in a relationship is not impolite — it is how people figure out which speech level and titles to use. Hierarchy by age is woven into everyday speech.":
    "Di Korea, menanyakan usia seseorang di awal hubungan bukan hal yang tidak sopan. Begitulah cara orang menentukan tingkat tuturan dan gelar yang digunakan. Hierarki usia terjalin dalam tuturan sehari-hari.",
  "A sunbae (senior) is someone who started before you — at school, work, or a club. A hoobae (junior) came after. The sunbae-hoobae relationship carries expectations of guidance and respect that last for years.":
    "Sunbae (senior) adalah seseorang yang mulai lebih dulu dari kamu, di sekolah, tempat kerja, atau klub. Hoobae (junior) datang setelahnya. Hubungan sunbae-hoobae membawa harapan bimbingan dan hormat yang bertahan bertahun-tahun.",

  // -- Lessons (UK) ---------------------------------------------------------
  "Polite Small Talk": "Obrolan Ringan yang Sopan",
  'British conversation leans heavily on understatement, indirectness, and the weather. "Not bad" can mean "excellent". "A bit of a problem" can mean "a serious problem".':
    'Percakapan Inggris sangat bertumpu pada cara bicara yang tidak berlebihan, penyampaian tidak langsung, dan cuaca. "Not bad" bisa berarti "sangat bagus". "A bit of a problem" bisa berarti "masalah serius".',
  "A formal first-meeting greeting (not a real question)": "Sapaan formal pertemuan pertama (bukan pertanyaan sebenarnya)",
  "Traditionally replied to with the same phrase, not with an actual report on how you are.":
    "Biasanya dibalas dengan ungkapan yang sama, bukan dengan kabar keadaan kamu yang sebenarnya.",
  "Being introduced at a formal event.": "Diperkenalkan dalam acara formal.",
  "Hello / How are you? (casual)": "Halo / Apa kabar? (santai)",
  'A very common informal greeting. It is not a question about your health, just say "Yeah, you?"':
    'Sapaan informal yang sangat umum. Ini bukan pertanyaan tentang kesehatan kamu, cukup jawab "Yeah, you?"',
  "Meeting a friend on the street.": "Bertemu teman di jalan.",
  "A common ice-breaker about the weather": "Pembuka percakapan yang umum tentang cuaca",
  "Talking about the weather is a safe, friendly opener, the meaning matters less than the gesture of connection.":
    "Membicarakan cuaca adalah pembuka yang aman dan ramah, maknanya kurang penting daripada gestur pertemanan.",
  "Starting a conversation with a neighbour or shopkeeper.": "Memulai percakapan dengan tetangga atau penjaga toko.",
  "Thank you / goodbye / cheers": "Terima kasih / sampai jumpa / cheers",
  "Remarkably versatile: thanks, bye, or a toast. Context tells you which.":
    "Luar biasa serbaguna: terima kasih, sampai jumpa, atau tos. Konteks yang menentukan.",
  "When someone holds a door or hands you something.": "Saat seseorang membukakan pintu atau menyerahkan sesuatu.",
  "Apology / excuse me / what did you say?": "Maaf / permisi / apa katamu?",
  "Used to apologize, to get attention, or to ask someone to repeat themselves. Britain apologizes frequently as a social lubricant.":
    "Digunakan untuk meminta maaf, menarik perhatian, atau meminta seseorang mengulangi ucapannya. Orang Inggris sering meminta maaf sebagai pelumas sosial.",
  "Bumping into someone or not hearing what was said.": "Menabrak seseorang atau tidak mendengar yang diucapkan.",
  "Understatement is a virtue": "Berbicara tidak berlebihan adalah kebajikan",
  'Saying something is "quite good" may be high praise. "Not terrible" can be a compliment. Bragging or overstatement can read as boastful. Reading the gap between words and meaning is a key skill.':
    'Mengatakan sesuatu "quite good" bisa jadi pujian tinggi. "Not terrible" bisa jadi pujian. Berbicara terlalu membanggakan diri atau melebih-lebihkan bisa terasa kurang santai. Membaca celah antara kata dan makna adalah keterampilan kunci.',
  "Humor as connection": "Humor sebagai penghubung",
  "Self-deprecation, irony, and dry humor are common ways to build rapport. Being the butt of your own joke is often a sign of friendliness, not low self-esteem.":
    "Menertawakan diri sendiri, ironi, dan humor kering adalah cara umum membangun kedekatan. Menjadikan diri sendiri bahan lelucon sering menjadi tanda keramahan, bukan berarti kurang percaya diri.",

  // -- Learning materials (Bahan Belajar) ------------------------------------
  // English is the source language (database/seeders/LearningMaterialContent.php);
  // these keys must match it exactly. Slugs stay untranslated.
  "Understanding Communication in Japan": "Mengenal Komunikasi di Jepang",
  "Greetings and Introductions": "Sapaan dan Perkenalan",
  "Formality and Hierarchy": "Formalitas dan Hierarki",
  "Etiquette for Meeting New People": "Etika Saat Bertemu Orang Baru",
  "Understanding Communication in Indonesia": "Mengenal Komunikasi di Indonesia",
  "Why context matters in Japanese conversation, and how to read the signals around you.":
    "Mengapa konteks penting dalam percakapan Jepang, dan bagaimana membaca sinyal di sekitar kamu.",
  "A small set of greetings and one introduction pattern that carry you through most first meetings.":
    "Beberapa sapaan dan satu pola perkenalan yang bisa kamu andalkan di sebagian besar pertemuan pertama.",
  "How Japanese registers work, and a simple strategy for choosing the right level of politeness.":
    "Cara kerja tingkat tutur bahasa Jepang, dan strategi sederhana untuk memilih tingkat kesopanan yang tepat.",
  "Small, learnable signals for greetings, introductions, and opening conversations.":
    "Sinyal kecil yang bisa dipelajari untuk sapaan, perkenalan, dan membuka percakapan.",
  "How warmth, indirectness, and a smile shape Indonesian conversation.":
    "Bagaimana kehangatan, penyampaian tidak langsung, dan senyuman membentuk percakapan Indonesia.",
  "Time-of-day greetings, the role of Pak/Bu/Kak, and a simple self-introduction.":
    "Sapaan sesuai waktu, peran Pak/Bu/Kak, dan perkenalan diri yang sederhana.",
  Introduction: "Pengantar",
  "Reading the situation": "Membaca situasi",
  "Body language": "Bahasa tubuh",
  "Key takeaway": "Poin utama",
  "Greetings you will hear": "Sapaan yang sering dipakai",
  "The order of an introduction": "Urutan perkenalan",
  "Names and titles": "Nama dan jabatan",
  "Levels of formality": "Tingkat formalitas",
  "Hierarchy and context": "Hierarki dan konteks",
  "What to avoid": "Yang sebaiknya dihindari",
  "Greetings and bowing": "Sapaan dan membungkuk",
  "Exchanging business cards": "Pertukaran kartu nama",
  "Safe opening topics": "Topik pembuka yang aman",
  "Self-effacing language": "Bahasa yang tidak menonjolkan diri",
  "Everyday Indonesian": "Bahasa Indonesia yang santai",
  "Pak, Bu, and Kak": "Pak, Bu, dan Kak",
  "Introducing yourself": "Perkenalan diri",
  "Handshakes and the right hand": "Salaman dan tangan kanan",
  "Communication in Japan is often described as high-context: what is left unsaid can matter as much as what is spoken. This does not mean people are secretive, rather that shared understanding is commonly assumed, especially among people who know each other well.\n\nAs a learner you are not expected to master these patterns immediately. Most people will make allowances for outsiders. What helps is awareness: noticing when a conversation relies on context, and adjusting gradually.":
    "Komunikasi di Jepang sering digambarkan sebagai komunikasi konteks tinggi: hal yang tidak diucapkan bisa sama pentingnya dengan yang diucapkan. Ini bukan berarti orang bersikap kaku, melainkan pemahaman bersama umumnya sudah diandaikan, terutama di antara orang yang sudah saling mengenal.\n\nSebagai pembelajar, kamu tidak dituntut langsung menguasai pola-pola ini. Sebagian besar orang akan memaklumi pendatang. Yang membantu adalah kesadaran: memperhatikan kapan sebuah percakapan bergantung pada konteks, lalu menyesuaikan diri secara bertahap.",
  "In many situations, silence is comfortable rather than awkward. A pause before answering can signal that a question is being taken seriously. Rushing to fill silence may read as impatient, depending on context.":
    "Dalam banyak situasi, diam terasa nyaman, bukan canggung. Jeda sebelum menjawab bisa menandakan bahwa sebuah pertanyaan dipertimbangkan dengan sungguh-sungguh. Terlalu cepat mengisi keheningan bisa terasa tergesa-gesa, tergantung konteksnya.",
  "Body language tends to be reserved. A slight bow often accompanies greetings, and pointing is commonly replaced with an open-handed gesture. Eye contact is frequently softer and shorter than in Western conversation. This is commonly a sign of respect rather than disinterest.":
    "Bahasa tubuh cenderung terkendali. Membungkuk sedikit sering menyertai sapaan, dan menunjuk umumnya diganti dengan gestur telapak tangan terbuka. Kontak mata sering lebih lembut dan singkat dibandingkan percakapan Barat. Ini umumnya tanda hormat, bukan berarti kurang berminat.",
  "High-context communication rewards patience and observation. Listen for what is implied, keep your body language calm, and remember that in many situations less is more.":
    "Komunikasi konteks tinggi menghargai kesabaran dan pengamatan. Dengarkan hal yang tersirat, jaga bahasa tubuh tetap tenang, dan ingat bahwa dalam banyak situasi, sedikit bicara justru lebih baik.",
  "Greetings set the tone for every relationship. The greeting you choose commonly signals how formal the interaction is, so it is worth learning a small set of reliable phrases before relying on improvisation.":
    "Sapaan menentukan nada setiap hubungan. Sapaan yang kamu pilih umumnya menandakan seberapa formal interaksinya, jadi ada baiknya mempelajari beberapa ungkapan yang bisa diandalkan sebelum mengandalkan improvisasi.",
  "Konnichiwa works as a daytime greeting in most everyday situations. Ohayou gozaimasu is the polite morning form. Hajimemashite is used specifically the first time you meet someone, followed by your introduction.":
    "Konnichiwa berfungsi sebagai sapaan siang hari di sebagian besar situasi sehari-hari. Ohayou gozaimasu adalah bentuk sopan untuk pagi. Hajimemashite khusus dipakai saat pertama kali bertemu seseorang, lalu dilanjutkan dengan perkenalan diri.",
  'A common self-introduction pattern: name, affiliation, then yoroshiku onegaishimasu to close. For example: "Watashi wa [nama] desu. Indonesia kara kimashita. Yoroshiku onegaishimasu." The closing phrase politely asks for goodwill as the relationship begins, and has no direct English equivalent.':
    'Pola perkenalan diri yang umum: nama, afiliasi, lalu yoroshiku onegaishimasu sebagai penutup. Contohnya: "Watashi wa [nama] desu. Indonesia kara kimashita. Yoroshiku onegaishimasu." Ungkapan penutup ini dengan sopan memohon niat baik saat hubungan dimulai, dan tidak memiliki padanan langsung dalam bahasa Indonesia.',
  "Using someone's family name plus a title such as -san is the safe default in most situations. First names are commonly reserved for close friends, and switching to them usually happens only when invited.":
    "Menggunakan nama keluarga ditambah sebutan seperti -san adalah pilihan aman dalam sebagian besar situasi. Nama depan umumnya untuk teman dekat, dan beralih ke nama depan biasanya hanya terjadi setelah dipersilakan.",
  "Match your greeting to the time of day and the setting. When unsure, the more formal option is commonly the safer choice, and yoroshiku onegaishimasu is the polite way to close a first introduction.":
    "Sesuaikan sapaan dengan waktu dan situasinya. Jika ragu, pilihan yang lebih formal umumnya lebih aman, dan yoroshiku onegaishimasu adalah cara sopan menutup perkenalan pertama.",
  "Japanese has built-in registers: the same sentence changes shape depending on who is listening. You do not need perfect grammar to show respect, but recognizing which register a conversation uses will help you follow along and respond appropriately.":
    "Bahasa Jepang memiliki tingkat tutur bawaan: kalimat yang sama berubah bentuk tergantung kepada siapa kamu berbicara. Kamu tidak perlu tata bahasa sempurna untuk menunjukkan hormat, tetapi mengenali tingkat tutur yang dipakai sebuah percakapan akan membantu kamu mengikuti dan merespons dengan tepat.",
  "Speech can range from casual (friends, family) to polite -desu/-masu forms (most everyday interactions) to keigo, the honorific language used in formal service and business settings. As a visitor, polite -desu/-masu form covers nearly every situation you will encounter.":
    "Tuturan bisa berkisar dari kasual (teman, keluarga), bentuk sopan -desu/-masu (sebagian besar interaksi sehari-hari), hingga keigo, bahasa hormat yang dipakai dalam layanan formal dan dunia usaha. Sebagai pendatang, bentuk sopan -desu/-masu sudah mencakup hampir semua situasi yang akan kamu temui.",
  "Seniority and role commonly shape expectations. A classmate, a teacher, and a shop assistant may each hear a different version of the same sentence from you. This is not about flattery. It is a shared map of the relationship. In many situations the safest strategy is to start polite and let the other person set the informal tone.":
    "Senioritas dan peran umumnya membentuk harapan. Teman sekelas, guru, dan pramuniaga bisa mendengar versi berbeda dari kalimat yang sama. Ini bukan soal menjilat. Ini peta hubungan yang dipahami bersama. Dalam banyak situasi, strategi paling aman adalah memulai dengan sopan dan membiarkan lawan bicara menentukan nada santainya.",
  "Being overly casual too early can come across as presumptuous, and mixed registers in one sentence can confuse the listener. If someone offers a more casual style, mirroring it is usually welcome.":
    "Terlalu santai terlalu cepat bisa terasa terlalu akrab, dan mencampur tingkat tutur dalam satu kalimat bisa membingungkan lawan bicara. Jika seseorang menawarkan gaya yang lebih santai, menirunya biasanya diterima.",
  "Politeness is contextual, not fixed. Start formal, observe how the other person speaks, and adjust. That adjustment itself communicates respect.":
    "Kesopanan bergantung konteks, bukan tetap. Mulailah dengan formal, amati cara lawan bicara berbicara, lalu sesuaikan. Penyesuaian itu sendiri sudah menyampaikan rasa hormat.",
  "Etiquette around first meetings is mostly about small, learnable signals: how you greet, where you look, how you exchange items, and when you speak.":
    "Etika pertemuan pertama sebagian besar berkaitan dengan sinyal kecil yang bisa dipelajari: cara kamu menyapa, ke mana kamu memandang, bagaimana kamu menerima dan memberi benda, serta kapan kamu berbicara.",
  "A light bow commonly accompanies a greeting. The depth depends on formality and setting. In casual student contexts a nod is often enough. A handshake may be offered to visitors, and following the other person's lead is usually a safe choice.":
    "Membungkuk ringan sering menyertai sapaan. Dalamnya tergantung formalitas dan situasinya. Dalam suasana santai di kalangan pelajar, anggukan sering sudah cukup. Jabat tangan kadang ditawarkan kepada tamu, dan mengikuti arahan lawan bicara biasanya pilihan aman.",
  "In business settings, cards are given and received with both hands, and a brief moment is taken to read the card rather than pocketing it immediately. Students rarely exchange cards, but the underlying principle of treating the exchange with care applies broadly.":
    "Dalam lingkungan bisnis, kartu nama diberikan dan diterima dengan kedua tangan, lalu dibaca sejenak sebelum disimpan. Pelajar jarang bertukar kartu nama, tetapi prinsip dasarnya, memperlakukan pertukaran itu dengan penuh perhatian, berlaku luas.",
  "Safe opening topics commonly include where you are from, how long you have been in Japan, and light questions about the shared setting. Personal questions about income or relationships are usually avoided in first meetings, though curiosity about your home country is often genuinely welcomed.":
    "Topik pembuka yang aman umumnya mencakup asal kamu, sudah berapa lama di Jepang, dan pertanyaan ringan tentang situasi bersama. Pertanyaan pribadi tentang penghasilan atau hubungan biasanya dihindari pada pertemuan pertama, meskipun rasa ingin tahu tentang negara asal kamu sering disambut dengan tulus.",
  "Small gestures carry weight: a light bow, two hands, a measured pace. When unsure, mirror the other person's formality and let the conversation develop gradually.":
    "Gestur kecil punya bobot: membungkuk ringan, dua tangan, langkah yang terukur. Jika ragu, tiru tingkat formalitas lawan bicara dan biarkan percakapan berkembang bertahap.",
  "Indonesian communication commonly blends warmth with indirectness. A smile is the default social signal: it can express welcome, ease an awkward moment, or gently soften a refusal. Reading which one applies depends heavily on context.":
    "Komunikasi Indonesia umumnya memadukan kehangatan dengan penyampaian yang tidak langsung. Senyuman adalah sinyal sosial yang lazim: bisa berarti sambutan, membuat suasana lebih nyaman, atau melembutkan penolakan. Untuk membaca maknanya, konteks sangat menentukan.",
  'In many situations people avoid blunt refusals. "Nanti dulu" (later) or "Insya Allah" can be polite ways of declining without saying no directly. This is intended to protect the mood of the conversation, not to confuse you.':
    'Dalam banyak situasi, orang menghindari penolakan yang terlalu langsung. "Nanti dulu" atau "Insya Allah" bisa menjadi cara sopan menolak tanpa mengatakan tidak secara langsung. Ini dimaksudkan untuk menjaga suasana percakapan, bukan untuk membingungkan kamu.',
  "Bahasa Indonesia is notably approachable: pronunciation is consistent, and locals frequently appreciate learners trying even a few words. Casual speech among peers uses a relaxed register quite different from formal news or classroom Indonesian.":
    "Bahasa Indonesia terbilang mudah didekati: pelafalannya konsisten, dan orang lokal sering menghargai pembelajar yang mencoba walau hanya beberapa kata. Tuturan santai di antara teman sebaya memakai ragam yang cukup berbeda dari bahasa Indonesia formal di berita atau kelas.",
  "Warmth first, precision later. A friendly tone, a smile, and simple greetings carry you further than perfect grammar in most first meetings.":
    "Hangat dulu, presisi kemudian. Nada ramah, senyum, dan sapaan sederhana membawa kamu lebih jauh daripada tata bahasa sempurna dalam sebagian besar pertemuan pertama.",
  'Greetings vary by time of day (selamat pagi/siang/sore/malam), and the informal "Halo" works widely. What matters more is how you address the person in front of you.':
    'Sapaan berbeda menurut waktu (selamat pagi/siang/sore/malam), dan "Halo" yang santai bisa dipakai di banyak situasi. Yang lebih penting adalah cara kamu menyapa orang di depan kamu.',
  "Adding Pak (Mr.), Bu (Mrs.), or the neutral Kak before or after a name politely acknowledges seniority or service roles. In many situations this small gesture matters more than the formality of the words themselves.":
    "Menambahkan Pak, Bu, atau Kak yang netral sebelum atau sesudah nama secara sopan mengakui senioritas atau peran pelayanan. Dalam banyak situasi, gestur kecil ini lebih penting daripada tingkat formalitas kata-katanya sendiri.",
  'A simple introduction: "Nama saya [nama], dari Indonesia. Senang berkenalan dengan Anda." Among peers, "Senang kenal!" is the natural casual form. A handshake (salam) commonly follows, sometimes touching the handshake lightly to the chest as a sign of respect for elders.':
    'Perkenalan sederhana: "Nama saya [nama], dari Indonesia. Senang berkenalan dengan Anda." Di antara teman sebaya, "Senang kenal!" adalah bentuk santai yang natural. Jabat tangan (salam) sering menyusul, kadang dengan menyentuhkan tangan ke dada sebagai tanda hormat kepada yang lebih tua.',
  "Greetings are commonly made with the right hand, or both hands for elders. Between same-age friends the salam is light and quick. With older people a slight bow often accompanies it.":
    "Sapaan umumnya dilakukan dengan tangan kanan, atau kedua tangan untuk yang lebih tua. Di antara teman seusia, salam ringan dan cepat. Dengan orang yang lebih tua, sering disertai sedikit membungkuk.",

  // -- Practice (Latihan) situations, prompts and culture notes --------------
  // Situations are authored on the exercise; the correct answer stays a
  // catalog expression so its text and meaning are never duplicated.
  "You run into a classmate you have not seen for a few days.":
    "Kamu bertemu teman sekelas yang sudah beberapa hari tidak kamu temui.",
  "Which expression fits to ask how they are doing?":
    "Ungkapan mana yang sesuai untuk menanyakan keadaannya?",
  'In Indonesian conversation, "Apa kabar?" can work as a greeting and as a real question about how someone is doing. The reply is not fixed. A short answer is common, and it can be adjusted to the situation and to how well you know the person.':
    'Dalam percakapan bahasa Indonesia, "Apa kabar?" dapat berfungsi sebagai sapaan sekaligus pertanyaan sungguhan tentang keadaan seseorang. Jawabannya tidak tetap. Jawaban singkat adalah hal yang umum, dan bisa disesuaikan dengan situasi serta seberapa dekat kamu dengan orang itu.',
  "You are being introduced to a teacher in a formal setting.":
    "Kamu diperkenalkan kepada seorang guru dalam situasi resmi.",
  "Which opening fits this situation best?":
    "Ungkapan pembuka mana yang paling sesuai dengan situasi ini?",
  "You arrive at school in the morning and greet your teacher.":
    "Kamu tiba di sekolah pada pagi hari dan menyapa gurumu.",
  "Which greeting fits this moment?": "Sapaan mana yang sesuai untuk situasi ini?",
  "You are introduced to someone for the first time.":
    "Kamu diperkenalkan kepada seseorang untuk pertama kalinya.",
  "Which expression fits a first meeting?": "Ungkapan mana yang sesuai untuk pertemuan pertama?",
  "You need a stranger's attention to ask for directions.":
    "Kamu perlu menarik perhatian orang yang belum kamu kenal untuk menanyakan arah.",
  "Which expression fits this situation?": "Ungkapan mana yang sesuai untuk situasi ini?",
  "You greet your teacher at school.": "Kamu menyapa gurumu di sekolah.",
  "Which greeting fits this situation?": "Sapaan mana yang sesuai untuk situasi ini?",

  '"Permisi" is a flexible polite word. It can mean "excuse me" when passing someone, "may I come in?" at a door, or "goodbye, I am leaving" when you step away. The situation makes the meaning clear.':
    '"Permisi" adalah kata sopan yang fleksibel. Bisa berarti "permisi" saat melewati orang, "boleh saya masuk?" di depan pintu, atau "selamat tinggal, saya pergi" saat berpamitan. Situasinya membuat makna itu jelas.',
  '"はじめまして" is the first line of a self-introduction. In a school setting, say it clearly, give your name, and finish with "よろしくお願いします" so the other person knows how to continue.':
    '"はじめまして" adalah kalimat pertama dalam perkenalan diri. Di sekolah, ucapkan dengan jelas, sebutkan namamu, lalu tutup dengan "よろしくお願いします" agar lawan bicara tahu cara melanjutkannya.',
  '"すみません" is a useful word to have ready in class. It can call a teacher\'s attention, excuse a small mistake, or thank someone for helping you.':
    '"すみません" adalah kata yang berguna untuk disiapkan di kelas. Bisa dipakai untuk memanggil guru, meminta maaf atas kesalahan kecil, atau berterima kasih karena sudah dibantu.',
  '"Apa kabar?" is a friendly opener in many Indonesian conversations. It can be a real question or a light greeting, so a short answer and a return question usually keep the exchange comfortable.':
    '"Apa kabar?" adalah pembuka yang ramah dalam banyak percakapan Indonesia. Bisa menjadi pertanyaan sungguhan atau sapaan ringan, jadi jawaban singkat dan pertanyaan balik biasanya membuat obrolan tetap nyaman.',
  '"Senang bertemu dengan Anda" is a formal way to say you are pleased to meet someone. In a classroom or office, it pairs well with a clear name and a polite tone.':
    '"Senang bertemu dengan Anda" adalah cara formal untuk mengatakan bahwa kamu senang berjumpa dengan seseorang. Di kelas atau kantor, ungkapan ini cocok dipadukan dengan nama yang jelas dan nada yang sopan.',
  '"Selamat pagi" is a morning greeting. If you meet the same person later, "Selamat siang" or "Selamat sore" shows that you noticed the time of day.':
    '"Selamat pagi" adalah sapaan pagi. Jika bertemu orang yang sama nanti, "Selamat siang" atau "Selamat sore" menunjukkan bahwa kamu memperhatikan waktu hari itu.',
  'A polite first meeting often includes a smile, a clear name, and this phrase. The exact gesture can vary, so follow the other person\'s lead.':
    'Pertemuan pertama yang sopan sering mencakup senyum, nama yang jelas, dan ungkapan ini. Gesturnya bisa berbeda-beda, jadi ikuti isyarat lawan bicara.',
  '"Senang bertemu dengan Anda" is a polite first-meeting phrase. "Anda" keeps the tone formal, while "kamu" or "Senang kenal" is more natural with friends and classmates.':
    '"Senang bertemu dengan Anda" adalah ungkapan sopan untuk pertemuan pertama. "Anda" menjaga nada formal, sedangkan "kamu" atau "Senang kenal" lebih natural bersama teman dan teman sekelas.',
  '"Selamat pagi" is used in the morning. Later in the day, "Selamat siang" or "Selamat sore" fits better. A friendly "Halo" works in many informal situations.':
    '"Selamat pagi" dipakai pada pagi hari. Saat hari semakin siang, "Selamat siang" atau "Selamat sore" lebih sesuai. "Halo" yang ramah bisa dipakai dalam banyak situasi santai.',
  "When you say this phrase, a smile and a light nod are usually enough. A handshake is welcome in many settings, but follow the other person's cue rather than assuming.":
    "Saat mengucapkan ungkapan ini, senyum dan anggukan ringan biasanya sudah cukup. Jabat tangan diterima di banyak situasi, tetapi ikuti isyarat lawan bicara daripada menganggapnya selalu diinginkan.",
  '"Selamat sore" is a late-afternoon greeting, roughly from mid-afternoon until the sky begins to darken. If you are unsure about the time, "Halo" is a safe, friendly choice.':
    '"Selamat sore" adalah sapaan sore hari, kira-kira dari tengah sore sampai langit mulai gelap. Jika kamu ragu tentang waktunya, "Halo" adalah pilihan yang aman dan ramah.',
  '"Sampai jumpa" means "see you later" and works in many friendly goodbyes. When leaving someone\'s home, "Permisi dulu" is another polite way to announce that you are going.':
    '"Sampai jumpa" berarti "sampai bertemu lagi" dan cocok untuk banyak perpisahan yang ramah. Saat meninggalkan rumah seseorang, "Permisi dulu" adalah cara sopan lain untuk memberi tahu bahwa kamu akan pergi.',
  '"Senang berkenalan dengan Anda" is a warm, polite way to close an introduction. With classmates or new friends, "Senang kenal!" sounds more relaxed and is often enough.':
    '"Senang berkenalan dengan Anda" adalah cara yang hangat dan sopan untuk menutup perkenalan. Dengan teman sekelas atau teman baru, "Senang kenal!" terdengar lebih santai dan sering sudah cukup.',
  '"はじめまして" (hajimemashite) is used when you meet someone for the first time. A light bow and your name usually follow, and "よろしくお願いします" can close the introduction.':
    '"はじめまして" (hajimemashite) dipakai saat bertemu seseorang untuk pertama kali. Biasanya dilanjutkan dengan membungkuk ringan dan menyebut nama, lalu "よろしくお願いします" untuk menutup perkenalan.',
  '"すみません" (sumimasen) can get someone\'s attention, offer a light apology, or thank someone for a favor. The situation and your tone decide which meaning is heard.':
    '"すみません" (sumimasen) bisa dipakai untuk menarik perhatian, meminta maaf ringan, atau berterima kasih atas bantuan. Situasi dan nada bicaramu menentukan makna yang diterima.',
  '"おはよう" is a casual morning greeting for friends, family, and classmates you know well. With a teacher or someone older, use the polite form "おはようございます".':
    '"おはよう" adalah sapaan pagi santai untuk teman, keluarga, dan teman sekelas yang sudah akrab. Kepada guru atau orang yang lebih tua, gunakan bentuk sopan "おはようございます".',
  '"こんばんは" is an evening greeting used after dark. It is not a goodbye, so use it when you meet someone rather than when you leave.':
    '"こんばんは" adalah sapaan malam yang dipakai setelah gelap. Ini bukan ucapan perpisahan, jadi pakailah saat bertemu seseorang, bukan saat pergi.',
  '"またね" is a casual goodbye between friends and classmates. "さようなら" can sound more formal or final, so it is less common in everyday chats among close friends.':
    '"またね" adalah ucapan perpisahan santai di antara teman dan teman sekelas. "さようなら" bisa terdengar lebih formal atau final, jadi lebih jarang dipakai dalam obrolan sehari-hari bersama teman dekat.',
  '"失礼します" (shitsurei shimasu) is often said when entering or leaving a room, especially when others are still there. It politely acknowledges the people you are passing or leaving.':
    '"失礼します" (shitsurei shimasu) sering diucapkan saat masuk atau keluar ruangan, terutama jika masih ada orang lain di sana. Ungkapan ini secara sopan mengakui keberadaan orang yang kamu lewati atau tinggalkan.',
  '"お願いします" (onegaishimasu) is a polite way to make a request or ask for help. It can stand alone or follow what you need, and it softens the request.':
    '"お願いします" (onegaishimasu) adalah cara sopan untuk menyampaikan permintaan atau meminta bantuan. Ungkapan ini bisa berdiri sendiri atau mengikuti apa yang kamu butuhkan, dan membuat permintaan terasa lebih halus.',
  '"お名前は何ですか" (onamae wa nan desu ka) asks for someone\'s name politely. In many situations, using a family name plus "-san" is a safe way to address them until they invite you to use something else.':
    '"お名前は何ですか" (onamae wa nan desu ka) adalah cara sopan menanyakan nama seseorang. Dalam banyak situasi, memakai nama keluarga ditambah "-san" adalah cara aman untuk menyapa sampai mereka mempersilakan kamu memakai panggilan lain.',
  '"お会いできてうれしいです" (oai dekite ureshii desu) means you are glad to meet someone. It fits a first meeting or a formal introduction, and a light bow often accompanies it.':
    '"お会いできてうれしいです" (oai dekite ureshii desu) berarti kamu senang bisa bertemu seseorang. Ungkapan ini cocok untuk pertemuan pertama atau perkenalan formal, dan sering disertai anggukan atau membungkuk ringan.',
  '"처음 뵙겠습니다" (cheoeum boepgesseumnida) is a formal first-meeting greeting. A slight bow and a clear introduction help, and it is a safe choice with teachers, elders, or new adults.':
    '"처음 뵙겠습니다" (cheoeum boepgesseumnida) adalah sapaan formal untuk pertemuan pertama. Membungkuk sedikit dan memperkenalkan diri dengan jelas akan membantu, dan ungkapan ini aman dipakai kepada guru, orang yang lebih tua, atau orang dewasa yang baru dikenal.',
  '"안녕하세요" (annyeonghaseyo) is the polite everyday greeting. Use it with teachers, older students, and people you have just met. "안녕" is casual and better saved for close friends.':
    '"안녕하세요" (annyeonghaseyo) adalah sapaan sopan untuk sehari-hari. Pakailah kepada guru, siswa yang lebih senior, dan orang yang baru dikenal. "안녕" bersifat santai dan lebih cocok untuk teman dekat.',
  '"How do you do?" is a formal greeting used at introductions. It is not really a question about your health, and the traditional reply is simply "How do you do?" back.':
    '"How do you do?" adalah sapaan formal yang dipakai saat perkenalan. Ini bukan pertanyaan sungguhan tentang kesehatanmu, dan jawaban tradisionalnya cukup "How do you do?" kembali.',
  'This phrase can sound quite formal and is less common among younger people. "Nice to meet you" is a friendly, modern choice for most introductions.':
    'Ungkapan ini bisa terdengar cukup formal dan lebih jarang dipakai di kalangan orang muda. "Nice to meet you" adalah pilihan yang ramah dan modern untuk sebagian besar perkenalan.',
  'Weather comments are a low-pressure way to start a conversation. The exact weather matters less than the friendly signal, and a short reply such as "It\'s lovely, isn\'t it?" keeps it going.':
    'Komentar tentang cuaca adalah cara ringan untuk memulai percakapan. Cuaca persisnya tidak sepenting sinyal ramahnya, dan balasan singkat seperti "It\'s lovely, isn\'t it?" membuat percakapan tetap berjalan.',

  // -- Practice (Latihan) metadata: formality register -----------------------
  neutral: "Netral",
  formal: "Formal",
  casual: "Santai",

  // -- Explorer titles (levels) ---------------------------------------------
  Newcomer: "Pemula",
  "Curious Learner": "Pelajar Penasaran",
  "Culture Explorer": "Penjelajah Budaya",
  "Culture Navigator": "Navigator Budaya",
  "Culture Connector": "Penghubung Budaya",
  "Global Explorer": "Penjelajah Global",
  "Culture Ambassador": "Duta Budaya",

  // -- Learning material corrections ----------------------------------------
  "Use time-of-day greetings, add Pak/Bu/Kak when appropriate, and offer the right hand. A greeting like \"Apa kabar?\" can be both a warm opener and a real question, and the reply can be adjusted to the situation rather than being fixed.":
    "Gunakan sapaan sesuai waktu, tambahkan Pak/Bu/Kak bila sesuai, dan gunakan tangan kanan. Sapaan seperti \"Apa kabar?\" bisa menjadi pembuka yang hangat sekaligus pertanyaan sungguhan, dan jawabannya dapat disesuaikan dengan situasi, bukan harus selalu sama.",



  // -- Bahan Belajar: school, home, community, climate, unique --------------
  "School Life in Japan": "Kehidupan Sekolah di Jepang",
  "What a Japanese school day looks like, and the small routines that keep it running.": "Seperti apa hari sekolah di Jepang, dan rutinitas kecil yang menjaganya berjalan.",
  "School life in Japan is often remembered for its routines: changing shoes at the entrance, cleaning the classroom together, and a daily rhythm that mixes study with group activities. Exact practices vary by school, age group, and region, but many of these routines are common.": "Kehidupan sekolah di Jepang sering dikenang karena rutinitasnya: berganti alas kaki di pintu masuk, membersihkan kelas bersama-sama, dan irama harian yang memadukan belajar dengan kegiatan kelompok. Praktik persisnya berbeda-beda menurut sekolah, jenjang usia, dan daerah, tetapi banyak rutinitas ini cukup umum.",
  "A typical school day": "Hari sekolah yang biasa",
  "Classes usually start in the morning and follow a fixed timetable, with short breaks between lessons. Many schools provide a set lunch (kyushoku) eaten in the classroom, and students often take turns serving it. Clubs (bukatsudo) commonly meet after class and can take up a large part of school life.": "Pelajaran biasanya dimulai pagi dan mengikuti jadwal tetap, dengan istirahat singkat di antaranya. Banyak sekolah menyediakan makan siang bersama (kyushoku) yang dimakan di kelas, dan siswa biasanya bergiliran membagikannya. Klub (bukatsudo) umumnya bertemu setelah kelas dan bisa menghabiskan banyak waktu dalam kehidupan sekolah.",
  "Roles and respect": "Peran dan rasa hormat",
  "Students often stand when the teacher enters and bow before and after class. Uniforms are common, though the rules differ by school. Teachers are usually addressed as sensei, and older students (senpai) are treated with a degree of deference.": "Siswa sering berdiri saat guru masuk dan membungkuk sebelum serta sesudah pelajaran. Seragam umum dipakai, meski aturannya berbeda antarsekolah. Guru biasanya disapa sensei, dan siswa yang lebih senior (senpai) diperlakukan dengan rasa hormat tertentu.",
  "Taking part": "Ikut ambil bagian",
  "Following the group’s pace matters. Arrive on time, keep your desk tidy, and join cleaning or serving duties without being asked. Asking a classmate to show you a routine is usually welcome.": "Mengikuti irama kelompok itu penting. Datang tepat waktu, jaga meja tetap rapi, dan ikut tugas membersihkan atau membagikan makanan tanpa harus diminta. Bertanya kepada teman sekelas untuk menunjukkan suatu rutinitas biasanya diterima dengan baik.",
  "School life values participation as much as performance. Learn the routines, respect the roles, and offer to help.": "Kehidupan sekolah menghargai partisipasi sama seperti prestasi. Pelajari rutinitasnya, hormati perannya, dan tawarkan bantuan.",
  "At Home in Japan": "Kehidupan Rumah di Jepang",
  "The quiet etiquette of a Japanese home: shoes, shared space, and small daily habits.": "Etiket tenang di rumah Jepang: alas kaki, ruang bersama, dan kebiasaan kecil sehari-hari.",
  "A Japanese home can look compact from the outside, but its rules are precise. Many of them are about separating inside from outside and keeping shared spaces ready for the next person.": "Rumah Jepang bisa tampak mungil dari luar, tetapi aturannya cukup rinci. Banyak di antaranya tentang memisahkan bagian dalam dan luar serta menjaga ruang bersama tetap siap untuk orang berikutnya.",
  "Entering a home": "Masuk ke rumah",
  "Shoes are commonly removed at the entrance (genkan) and replaced with indoor slippers. The bathroom usually has its own slippers. Guests often bring a small gift (omiyage) when visiting, and it is common to offer it with both hands.": "Alas kaki biasanya dilepas di pintu masuk (genkan) dan diganti dengan sandal dalam rumah. Kamar mandi biasanya punya sandal tersendiri. Tamu sering membawa oleh-oleh kecil (omiyage) saat berkunjung, dan umumnya diberi dengan kedua tangan.",
  "Shared space": "Ruang bersama",
  "Floors are used for sitting and sleeping, so keeping them clean matters. Futons are aired and folded away in the morning in many homes. Bathing is often an evening ritual: wash first, then soak in the tub, which is shared.": "Lantai dipakai untuk duduk dan tidur, jadi kebersihannya penting. Kasur futon dijemur dan dilipat pada pagi hari di banyak rumah. Mandi sering menjadi ritual malam: bersihkan diri dulu, lalu berendam di bak yang dipakai bersama.",
  "Being a good guest": "Menjadi tamu yang baik",
  "Wait to be shown where to sit, keep your voice moderate, and do not start eating until invited. A short “ojama shimasu” on entering and “gochisosama deshita” after a meal are commonly appreciated.": "Tunggu sampai dipersilakan duduk, jaga suara tetap tenang, dan jangan mulai makan sebelum dipersilakan. Ucapan singkat “ojama shimasu” saat masuk dan “gochisosama deshita” setelah makan biasanya dihargai.",
  "At home, small separations such as shoes, slippers, and shared surfaces keep daily life smooth. Watch what your host does and follow it.": "Di rumah, pemisahan kecil seperti alas kaki, sandal, dan permukaan bersama membuat kehidupan sehari-hari berjalan lancar. Perhatikan apa yang dilakukan tuan rumah dan ikuti.",
  "Everyday Life in the Community": "Kehidupan Sehari-hari di Masyarakat",
  "Neighbourhood routines, public manners, and the quiet rules that keep shared spaces working.": "Rutinitas lingkungan, sopan santun di ruang publik, dan aturan tenang yang menjaga ruang bersama.",
  "Community life in Japan often runs on small, shared expectations: keeping noise low, sorting rubbish carefully, and looking after common areas. These are not usually enforced through conversation. People simply notice and adjust.": "Kehidupan masyarakat di Jepang sering berjalan di atas harapan kecil yang dibagi bersama: menjaga suara tetap pelan, memilah sampah dengan cermat, dan merawat area bersama. Hal ini biasanya tidak ditegakkan lewat percakapan. Orang cukup memperhatikan lalu menyesuaikan diri.",
  "Public space": "Ruang publik",
  "On trains, phone calls are commonly avoided and conversations are kept quiet. Queues form where marked, and priority seats are left free. At neighbourhood level, local associations (chonaikai) organise clean-ups, festivals, and disaster drills.": "Di kereta, panggilan telepon biasanya dihindari dan percakapan dibuat pelan. Antrean terbentuk di tempat yang ditandai, dan kursi prioritas dibiarkan kosong. Di tingkat lingkungan, perkumpulan setempat (chonaikai) mengorganisasi kerja bakti, festival, dan latihan bencana.",
  "Waste and shared areas": "Sampah dan area bersama",
  "Rubbish is usually sorted into categories such as burnable, non-burnable, and recyclable, then put out on set days. Bicycles are parked in designated spots. These details vary by municipality, so check the local rules rather than assuming.": "Sampah biasanya dipilah ke kategori seperti mudah terbakar, tidak mudah terbakar, dan dapat didaur ulang, lalu dikeluarkan pada hari yang ditentukan. Sepeda diparkir di tempat khusus. Detail ini berbeda antarkota, jadi periksa aturan setempat daripada menganggapnya sama.",
  "Joining in": "Ikut bergabung",
  "Greet neighbours briefly, follow the local sorting rules, and take your rubbish home when a bin is not provided. Helping at a local event is often the quickest way to be welcomed.": "Sapa tetangga dengan singkat, ikuti aturan pemilahan setempat, dan bawa pulang sampahmu bila tidak ada tempat sampah. Membantu di acara lingkungan sering menjadi cara tercepat untuk diterima.",
  "Community life works through small, consistent habits. Notice what people around you do, and match it.": "Kehidupan masyarakat berjalan melalui kebiasaan kecil yang konsisten. Perhatikan apa yang dilakukan orang di sekitarmu, lalu ikuti.",
  "Weather and Seasons in Japan": "Cuaca dan Musim di Jepang",
  "Four distinct seasons, a rainy spell, and what each one asks of daily life.": "Empat musim yang jelas, masa hujan, dan apa yang diminta masing-masing dari kehidupan sehari-hari.",
  "Japan has four clearly marked seasons, shaped by latitude and by the mountains that run through the islands. The same month can feel very different in Hokkaido, Tokyo, and Okinawa.": "Jepang memiliki empat musim yang jelas, dibentuk oleh garis lintang dan pegunungan yang membentang di kepulauannya. Bulan yang sama bisa terasa sangat berbeda di Hokkaido, Tokyo, dan Okinawa.",
  "Season by season": "Musim demi musim",
  "Spring is mild but changeable, with cherry blossoms moving north from late March. Summer is hot and humid in most of the country, with a rainy season (tsuyu) in June and early July. Autumn is often mild and dry. Winter brings snow to the north and the Sea of Japan coast, while Pacific-side cities are usually drier.": "Musim semi sejuk tetapi berubah-ubah, dengan bunga sakura bergerak ke utara mulai akhir Maret. Musim panas panas dan lembap di sebagian besar negara, dengan musim hujan (tsuyu) pada Juni dan awal Juli. Musim gugur sering sejuk dan kering. Musim dingin membawa salju ke utara dan pesisir Laut Jepang, sementara kota-kota di sisi Pasifik biasanya lebih kering.",
  "Weather in daily life": "Cuaca dalam keseharian",
  "Forecasts are followed closely, and many people carry a folding umbrella during the rainy season. Summer heat is taken seriously: hydration and shade matter. In winter, indoor heating can make rooms dry, and humidifiers are common.": "Ramalan cuaca diikuti dengan saksama, dan banyak orang membawa payung lipat selama musim hujan. Panas musim panas ditanggapi serius: hidrasi dan tempat teduh penting. Di musim dingin, pemanas ruangan bisa membuat udara kering, dan pelembap udara umum digunakan.",
  "What to pack": "Apa yang perlu dibawa",
  "Layers work in spring and autumn, breathable clothing in summer, and a warm coat with shoes that grip in winter if you travel north. An umbrella is useful in almost every season.": "Pakaian berlapis cocok untuk musim semi dan gugur, pakaian berbahan adem untuk musim panas, serta mantel hangat dan sepatu beralas kuat di musim dingin bila kamu ke utara. Payung berguna hampir di semua musim.",
  "Japan’s weather is seasonal and regional. Check the forecast for the place you are in, not just for the country as a whole.": "Cuaca Jepang bersifat musiman dan regional. Periksa ramalan untuk tempat kamu berada, bukan hanya untuk seluruh negara.",
  "What Makes Japan Distinct": "Hal Unik dari Jepang",
  "A few everyday details that often surprise first-time visitors, and why they exist.": "Beberapa detail sehari-hari yang sering menarik perhatian pendatang baru, dan mengapa itu ada.",
  "Some of Japan’s most distinctive features are ordinary things done carefully: convenience stores that work like small service hubs, trains that run to the minute, and a habit of packaging even small purchases neatly.": "Beberapa ciri paling khas Jepang justru hal biasa yang dilakukan dengan cermat: toko serba ada yang berfungsi seperti pusat layanan kecil, kereta yang berangkat tepat menit, dan kebiasaan mengemas bahkan pembelian kecil dengan rapi.",
  "Everyday surprises": "Kejutan sehari-hari",
  "Vending machines are everywhere and sell both hot and cold drinks. Convenience stores (konbini) offer bill payment, parcel delivery, and printing alongside food. Many shops wrap purchases carefully, and cash is still widely accepted even in large cities.": "Mesin penjual otomatis ada di mana-mana dan menjual minuman panas maupun dingin. Toko serba ada (konbini) menyediakan pembayaran tagihan, pengiriman paket, dan cetak dokumen selain makanan. Banyak toko mengemas belanjaan dengan rapi, dan uang tunai masih diterima luas bahkan di kota besar.",
  "Why these details": "Mengapa detail ini ada",
  "These habits often come from dense cities, high service expectations, and a preference for reliability. They are not a judgement about other places. They are one way this society has organised shared life.": "Kebiasaan ini sering muncul dari kota yang padat, harapan layanan yang tinggi, dan kecenderungan mengutamakan keandalan. Ini bukan penilaian terhadap tempat lain. Ini salah satu cara masyarakat ini menata kehidupan bersama.",
  "Reading the signs": "Membaca tanda",
  "Small details are often explained by signs: where to stand, where to put a tray, which bin to use. Taking an extra second to look is usually appreciated.": "Detail kecil sering dijelaskan lewat tanda: di mana berdiri, di mana meletakkan nampan, tempat sampah mana yang dipakai. Meluangkan sedikit waktu untuk melihat biasanya dihargai.",
  "Japan’s distinctiveness often lives in small, practical details. Notice them, use them, and avoid treating them as exotic.": "Keunikan Jepang sering hidup dalam detail kecil yang praktis. Perhatikan, gunakan, dan hindari menganggapnya sebagai sesuatu yang eksotis.",
  "School Life in Indonesia": "Kehidupan Sekolah di Indonesia",
  "A school day in Indonesia, from the morning start to the after-school routine.": "Hari sekolah di Indonesia, dari awal pagi hingga rutinitas setelah sekolah.",
  "Indonesian schools vary widely between cities and rural areas, and between public and private schools. Some routines are shared: an early start, uniforms, and a strong sense of class community.": "Sekolah di Indonesia sangat beragam antara kota dan daerah, serta antara sekolah negeri dan swasta. Beberapa rutinitasnya sama: mulai pagi, berseragam, dan rasa kebersamaan kelas yang kuat.",
  "Classes usually begin in the morning, often with a short assembly or prayer. Lessons follow a timetable with a break around the middle of the day. Many students buy food from the school canteen or nearby stalls (warung). Extracurricular activities (ekstrakurikuler) such as scouts, sports, or music often meet after class.": "Pelajaran biasanya dimulai pagi, sering dengan upacara singkat atau doa. Pelajaran mengikuti jadwal dengan istirahat sekitar tengah hari. Banyak siswa membeli makanan di kantin sekolah atau warung terdekat. Kegiatan ekstrakurikuler seperti pramuka, olahraga, atau musik biasanya berlangsung setelah kelas.",
  "Uniforms and respect": "Seragam dan rasa hormat",
  "Uniforms are common, and many schools expect a neat appearance. Students commonly stand to greet the teacher, and teachers are addressed as Pak or Bu. Older students may be called Kakak.": "Seragam umum dipakai, dan banyak sekolah mengharapkan penampilan rapi. Siswa biasanya berdiri untuk menyapa guru, dan guru disapa Pak atau Bu. Siswa yang lebih senior bisa dipanggil Kakak.",
  "Arrive on time, greet the teacher when entering, and ask before borrowing. Group work is common, so offering to help is a good way to join in.": "Datang tepat waktu, sapa guru saat masuk, dan minta izin sebelum meminjam. Kerja kelompok umum dilakukan, jadi menawarkan bantuan adalah cara baik untuk ikut terlibat.",
  "Indonesian school life balances structure with warmth. Learn the daily routine, greet people properly, and pitch in with the group.": "Kehidupan sekolah di Indonesia menyeimbangkan keteraturan dengan kehangatan. Pelajari rutinitas harian, sapa orang dengan pantas, dan ikut serta dalam kelompok.",
  "At Home in Indonesia": "Kehidupan Rumah di Indonesia",
  "The everyday rhythms of an Indonesian home: shoes, meals, and the people who share it.": "Irama sehari-hari rumah Indonesia: alas kaki, makan bersama, dan orang-orang yang tinggal di dalamnya.",
  "An Indonesian home is often a social place, with relatives and neighbours dropping by. Daily life tends to be flexible, but a few habits are common across many households.": "Rumah Indonesia sering menjadi tempat sosial, dengan kerabat dan tetangga yang mampir. Kehidupan sehari-hari cenderung fleksibel, tetapi beberapa kebiasaan umum ditemui di banyak rumah tangga.",
  "Coming in and eating": "Masuk dan makan",
  "Shoes are commonly left at the door, especially in homes with a tiled floor. Meals are often shared, and a host may encourage you to eat more. It is common to wait to be invited to start, and to use the right hand when eating or passing food.": "Alas kaki biasanya ditinggalkan di pintu, terutama di rumah berlantai keramik. Makan sering dilakukan bersama, dan tuan rumah mungkin mendorongmu makan lebih banyak. Umumnya kita menunggu dipersilakan untuk mulai, dan menggunakan tangan kanan saat makan atau memberikan makanan.",
  "Family and guests": "Keluarga dan tamu",
  "Older relatives are treated with particular respect. A guest may be offered the best seat or the first drink. Refusing food outright can feel abrupt. Taking a little is often a polite middle ground.": "Kerabat yang lebih tua diperlakukan dengan hormat khusus. Tamu bisa ditawari kursi terbaik atau minuman pertama. Menolak makanan secara langsung bisa terasa kurang halus. Mengambil sedikit sering menjadi jalan tengah yang sopan.",
  "Greet the oldest person first, accept something small when offered, and ask before entering a closed room. Saying that the food is good is always welcome.": "Sapa orang yang paling tua lebih dulu, terima sesuatu yang kecil saat ditawari, dan minta izin sebelum masuk kamar yang tertutup. Mengatakan bahwa makanannya enak selalu diterima dengan senang.",
  "At home, warmth is shown through sharing. Greet with respect, accept hospitality gracefully, and use your right hand.": "Di rumah, kehangatan ditunjukkan melalui berbagi. Sapa dengan hormat, terima keramahan dengan lapang, dan gunakan tangan kanan.",
  "Neighbourhood life in Indonesia, from gotong royong to the rhythm of the local warung.": "Kehidupan lingkungan di Indonesia, dari gotong royong hingga irama warung setempat.",
  "Community life in Indonesia is often close and informal. Neighbours know one another, shared spaces are used constantly, and helping out is part of the routine.": "Kehidupan masyarakat di Indonesia sering akrab dan informal. Tetangga saling mengenal, ruang bersama terus digunakan, dan saling membantu sudah menjadi bagian dari rutinitas.",
  "Neighbourhood rhythms": "Irama lingkungan",
  "Many neighbourhoods have a local leader (RT or RW) who coordinates events and information. Gotong royong, working together on shared tasks such as cleaning or building, is a common idea. Small shops and food stalls (warung) often act as meeting points.": "Banyak lingkungan memiliki ketua setempat (RT atau RW) yang mengoordinasi acara dan informasi. Gotong royong, bekerja bersama untuk tugas bersama seperti bersih-bersih atau membangun, adalah gagasan yang umum. Toko kecil dan warung makan sering menjadi titik berkumpul.",
  "Tone and harmony": "Nada dan keharmonisan",
  "Direct confrontation is often avoided in favour of keeping the mood calm. A smile or a light joke can ease tension. Discussions may be indirect, and decisions can take time because the comfort of the group matters.": "Perbedaan pendapat yang terbuka sering dihindari demi menjaga suasana tetap tenang. Senyum atau lelucon ringan dapat meredakan ketegangan. Pembicaraan bisa bersifat tidak langsung, dan keputusan bisa memakan waktu karena kenyamanan kelompok penting.",
  "Greet people when you pass, accept an invitation to sit for a moment, and offer to help at a neighbourhood event. Small gestures build familiarity quickly.": "Sapa orang saat berpapasan, terima ajakan duduk sebentar, dan tawarkan bantuan di acara lingkungan. Gestur kecil cepat membangun keakraban.",
  "Community life runs on relationships. Be present, be friendly, and help when you can.": "Kehidupan masyarakat berjalan di atas relasi. Hadir, bersikap ramah, dan bantu bila bisa.",
  "Weather and Seasons in Indonesia": "Cuaca dan Musim di Indonesia",
  "A tropical climate with two main seasons, and how daily life adapts to heat and rain.": "Iklim tropis dengan dua musim utama, dan bagaimana kehidupan sehari-hari beradaptasi dengan panas dan hujan.",
  "Indonesia sits on the equator, so temperatures stay warm year-round. Instead of four seasons, the year is usually described as a wet season and a dry season, with regional differences.": "Indonesia berada di garis khatulistiwa, sehingga suhu tetap hangat sepanjang tahun. Alih-alih empat musim, tahun biasanya dibagi menjadi musim hujan dan musim kemarau, dengan perbedaan antardaerah.",
  "Rain and heat": "Hujan dan panas",
  "The wet season commonly runs from around November to March, bringing heavy afternoon downpours, especially in the west. The dry season runs roughly from April to October. Humidity is high in most lowland areas, and mountain regions are noticeably cooler.": "Musim hujan umumnya berlangsung sekitar November hingga Maret, membawa hujan deras pada sore hari, terutama di bagian barat. Musim kemarau berlangsung kira-kira April hingga Oktober. Kelembapan tinggi di sebagian besar dataran rendah, dan daerah pegunungan terasa lebih sejuk.",
  "Living with the weather": "Hidup dengan cuaca",
  "Many people carry an umbrella or raincoat, and plans often allow for a sudden downpour. Buildings are designed for airflow and shade. In the dry season, water use and outdoor burning can be sensitive topics in some regions.": "Banyak orang membawa payung atau jas hujan, dan rencana sering memberi ruang untuk hujan mendadak. Bangunan dirancang untuk aliran udara dan keteduhan. Di musim kemarau, penggunaan air dan pembakaran di luar ruangan bisa menjadi hal sensitif di beberapa daerah.",
  "Light, breathable clothing, sandals or quick-drying shoes, and a compact umbrella. A light jacket helps in air-conditioned rooms and in the highlands.": "Pakaian ringan dan berbahan adem, sandal atau sepatu cepat kering, serta payung lipat. Jaket tipis membantu di ruangan ber-AC dan di dataran tinggi.",
  "Expect warmth and sudden rain. Dress for humidity, keep an umbrella nearby, and check local conditions when travelling.": "Perkirakan cuaca hangat dan hujan mendadak. Berpakaian untuk kelembapan, simpan payung di dekatmu, dan periksa kondisi setempat saat bepergian.",
  "What Makes Indonesia Distinct": "Hal Unik dari Indonesia",
  "An archipelago of thousands of islands, where everyday life carries many local flavours.": "Negara kepulauan dengan ribuan pulau, tempat kehidupan sehari-hari membawa banyak cita rasa lokal.",
  "Indonesia is the world’s largest archipelago, with more than 17,000 islands and hundreds of local languages. National life shares a common language, Bahasa Indonesia, while local traditions remain strong.": "Indonesia adalah negara kepulauan terbesar di dunia, dengan lebih dari 17.000 pulau dan ratusan bahasa daerah. Kehidupan nasional memakai bahasa bersama, Bahasa Indonesia, sementara tradisi lokal tetap kuat.",
  "Everyday variety": "Keberagaman sehari-hari",
  "Food, architecture, and greetings change noticeably between regions. Motorbikes are a common way to get around, and roadside food stalls are central to daily eating. The country also sits on the Pacific Ring of Fire, so earthquakes and volcanic activity are part of life in many areas.": "Makanan, arsitektur, dan sapaan berubah cukup jelas antardaerah. Sepeda motor adalah cara umum untuk berpindah, dan warung pinggir jalan menjadi pusat makan sehari-hari. Negara ini juga berada di Cincin Api Pasifik, sehingga gempa dan aktivitas gunung berapi menjadi bagian dari kehidupan di banyak daerah.",
  "Unity in diversity": "Bersatu dalam keberagaman",
  "The national motto, Bhinneka Tunggal Ika, means unity in diversity. Many Indonesians are used to switching between a local language and Indonesian, and religious and cultural calendars vary by region.": "Semboyan nasional, Bhinneka Tunggal Ika, berarti berbeda-beda tetapi tetap satu. Banyak orang Indonesia terbiasa berpindah antara bahasa daerah dan Bahasa Indonesia, dan kalender keagamaan serta budaya berbeda antardaerah.",
  "Reading the context": "Membaca konteks",
  "Ask which island or city someone is from. “Indonesia” covers very different places. Local customs, food, and even greetings can change from one province to the next.": "Tanyakan dari pulau atau kota mana seseorang berasal. “Indonesia” mencakup tempat-tempat yang sangat berbeda. Adat setempat, makanan, bahkan sapaan bisa berubah dari satu provinsi ke provinsi lain.",
  "Indonesia is plural by nature. Avoid treating one region’s habits as the whole country, and stay curious about local differences.": "Indonesia memang beragam sejak awal. Hindari menganggap kebiasaan satu daerah sebagai gambaran seluruh negara, dan tetap penasaran dengan perbedaan lokal.",

  // -- Scenario (demo) --------------------------------------------------------
  "First Day at School": "Hari Pertama di Sekolah",
  "You are a new exchange student at a Japanese high school. A classmate approaches you during break. How will you respond?":
    "Kamu adalah siswa pertukaran baru di SMA Jepang. Seorang teman sekelas menghampiri kamu saat istirahat. Bagaimana kamu merespons?",
  "It's your first day. During the lunch break, a boy with a friendly smile walks up to your desk.":
    "Ini hari pertamamu. Saat istirahat makan siang, seorang anak laki-laki dengan senyum ramah berjalan ke mejamu.",
  Haruto: "Haruto",
  "Haruto nods and gestures toward an empty seat. He seems to want to know more about you.":
    "Haruto mengangguk dan menunjuk ke kursi kosong. Sepertinya ia ingin tahu lebih banyak tentangmu.",
  "The bell rings. Haruto waves and heads back to his seat.":
    "Bel berbunyi. Haruto melambai dan kembali ke kursinya.",
  'Bow slightly and say "Hajimemashite. Watashi wa [name] desu."':
    'Membungkuk sedikit dan berkata "Hajimemashite. Watashi wa [nama] desu."',
  "Great approach": "Pendekatan yang hebat",
  "A small bow with a formal self-introduction fits the context well. In many Japanese school situations, this signals respect and awareness of social setting.":
    "Membungkuk kecil dengan perkenalan diri formal sangat cocok dengan konteks. Dalam banyak situasi sekolah Jepang, ini menandakan hormat dan kesadaran akan latar sosial.",
  'Smile and say "Hi! I\'m [name]. Nice to meet you!"':
    'Tersenyum dan berkata "Hai! Aku [nama]. Senang bertemu denganmu!"',
  "Good approach, with a note": "Pendekatan baik, dengan catatan",
  "Friendly and warm. In casual settings this is fine, but depending on context a slightly more formal phrasing may be expected on a first meeting in Japan.":
    "Ramah dan hangat. Dalam suasana santai ini baik-baik saja, tetapi tergantung konteks ungkapan yang sedikit lebih formal mungkin diharapkan pada pertemuan pertama di Jepang.",
  "Look at your phone and pretend not to notice him.": "Melihat ponsel dan berpura-pura tidak menyadarinya.",
  "Could be better": "Bisa lebih baik",
  "Ignoring someone who approaches you directly may come across as dismissive. Even a brief acknowledgment shows respect and helps avoid misunderstanding.":
    "Mengabaikan seseorang yang menyapa kamu langsung bisa membuat mereka merasa tidak dihargai. Bahkan balasan singkat menunjukkan hormat dan membantu menghindari kesalahpahaman.",
  'Say "Yoroshiku onegaishimasu" and ask about the class.':
    'Berkata "Yoroshiku onegaishimasu" dan bertanya tentang kelas.',
  "Using \"yoroshiku onegaishimasu\" here shows cultural awareness. It signals you understand the relationship is beginning and you ask for goodwill, a phrase with no real English equivalent.":
    "Menggunakan \"yoroshiku onegaishimasu\" di sini menunjukkan kesadaran budaya. Ini menandakan kamu memahami hubungan baru dimulai dan kamu memohon niat baik, ungkapan yang tidak ada padanannya dalam bahasa Inggris.",
  "Using \"yoroshiku onegaishimasu\" here shows cultural awareness. It signals you understand the relationship is beginning and you ask for goodwill — a phrase with no real English equivalent.":
    "Menggunakan \"yoroshiku onegaishimasu\" di sini menunjukkan kesadaran budaya. Ini menandakan kamu memahami hubungan baru dimulai dan kamu memohon niat baik. Ungkapan ini tidak memiliki padanan langsung dalam bahasa Inggris.",
  'Ask "What\'s your name?" directly.': 'Bertanya "Siapa namamu?" secara langsung.',
  "Good approach": "Pendekatan yang baik",
  "Asking directly is fine and clear. In many situations, leading with yoroshiku first softens the exchange, but curiosity is still welcomed.":
    "Bertanya langsung itu baik dan jelas. Dalam banyak situasi, mengawali dengan yoroshiku lebih dulu melembutkan percakapan, tetapi rasa ingin tahu tetap disambut.",
  'Bow lightly and say "Mata ashita" (See you tomorrow).':
    'Membungkuk ringan dan berkata "Mata ashita" (Sampai jumpa besok).',
  "Great closing": "Penutup yang hebat",
  "A light bow and a warm closing phrase leaves a positive impression. Acknowledging the end of an exchange matters as much as the start.":
    "Membungkuk ringan dan ungkapan penutup yang hangat meninggalkan kesan positif. Mengakui akhir percakapan sama pentingnya dengan awalnya.",
  'Wave and say "Bye!"': 'Melambai dan berkata "Dadah!"',
  "Good closing": "Penutup yang baik",
  "Friendly and clear. A wave works in casual school settings, though a slight bow may feel more natural to classmates.":
    "Ramah dan jelas. Lambaian cocok dalam suasana sekolah yang santai, meski sedikit membungkuk mungkin terasa lebih natural bagi teman sekelas.",

  // -- Quizzes -----------------------------------------------------------------
  "Meeting New People, Checkpoint": "Bertemu Orang Baru, Pos Pemeriksaan",
  "Check your understanding of greetings, self-introductions, and formality in Japanese.":
    "Uji pemahamanmu tentang sapaan, perkenalan diri, dan formalitas dalam bahasa Jepang.",
  "Which greeting is appropriate when meeting someone for the very first time?":
    "Sapaan mana yang tepat saat bertemu seseorang untuk pertama kalinya?",
  "Hajimemashite is used specifically the first time you meet someone.":
    "Hajimemashite digunakan khusus saat pertama kali bertemu seseorang.",
  "Ohayou is a casual morning greeting, not a first-meeting phrase.":
    "Ohayou adalah sapaan pagi yang santai, bukan ungkapan pertemuan pertama.",
  'Jaa ne means "see you later" and is used when parting.':
    'Jaa ne berarti "sampai jumpa lagi" dan digunakan saat berpisah.',
  "Itadakimasu is said before a meal.": "Itadakimasu diucapkan sebelum makan.",
  'What does "よろしくおねがいします" (Yoroshiku onegaishimasu) most closely express?':
    'Apa yang paling tepat diungkapkan "よろしくおねがいします" (Yoroshiku onegaishimasu)?',
  "A request for goodwill as a relationship begins": "Permohonan niat baik saat hubungan dimulai",
  "It has no exact English equivalent and signals goodwill at the start of a relationship.":
    "Ungkapan ini tidak ada padanan tepatnya dalam bahasa Inggris dan menandakan niat baik di awal hubungan.",
  "An apology for being late": "Permintaan maaf karena terlambat",
  "That would be すみません (Sumimasen) or ごめんなさい.": "Itu adalah すみません (Sumimasen) atau ごめんなさい.",
  "A formal goodbye": "Perpisahan formal",
  "Goodbyes use phrases such as さようなら or また明日.": "Perpisahan menggunakan ungkapan seperti さようなら atau また明日.",
  "A thank-you for a gift": "Ucapan terima kasih atas hadiah",
  "A thank-you would be ありがとうございます.": "Ucapan terima kasih adalah ありがとうございます.",
  "When you are unsure about the right level of formality, what is generally the safer choice?":
    "Saat kamu ragu tentang tingkat formalitas yang tepat, apa pilihan yang umumnya lebih aman?",
  "Use the more formal option until closeness is established":
    "Gunakan pilihan yang lebih formal sampai kedekatan terjalin",
  "Choosing the more formal register shows respect and can be softened later.":
    "Memilih ragam yang lebih formal menunjukkan hormat dan bisa dilembutkan kemudian.",
  "Use the most casual option to seem friendly": "Gunakan pilihan paling santai agar terlihat ramah",
  "Being overly casual too early can come across as presumptuous.":
    "Terlalu santai di awal bisa terasa terlalu akrab.",
  "Avoid speaking until the other person does": "Hindari berbicara sampai lawan bicara berbicara",
  "Silence may be read as disinterest rather than politeness.":
    "Diam bisa disalahartikan sebagai kurang berminat, bukan sebagai kesopanan.",
  "Mix formal and casual randomly": "Campur formal dan santai secara acak",
  "Inconsistent register can confuse the listener.": "Ragam yang tidak konsisten bisa membingungkan lawan bicara.",
  "Which phrase is described as having no direct English equivalent?":
    "Ungkapan mana yang digambarkan tidak memiliki padanan langsung dalam bahasa Inggris?",
  "Its meaning shifts with context and cannot be translated one-to-one.":
    "Maknanya berubah mengikuti konteks dan tidak bisa diterjemahkan satu per satu.",
  'Konnichiwa maps cleanly to "hello" or "good afternoon".':
    'Konnichiwa sejajar dengan "halo" atau "selamat siang".',
  'It has close equivalents such as "excuse me" or "sorry".':
    'Ungkapan ini memiliki padanan dekat seperti "permisi" atau "maaf".',
  'This corresponds directly to "good morning".': 'Ini sejajar langsung dengan "selamat pagi".',
  "Meeting New People, Indonesian Checkpoint": "Bertemu Orang Baru, Pos Pemeriksaan Indonesia",
  "Check your understanding of Indonesian greetings, respect, and the meaning of a smile.":
    "Uji pemahamanmu tentang sapaan Indonesia, hormat, dan makna senyuman.",
  "What is the standard polite greeting in the morning?": "Apa sapaan sopan standar pada pagi hari?",
  "Selamat pagi is the standard polite morning greeting.": "Selamat pagi adalah sapaan pagi sopan yang standar.",
  'Selamat malam means "good evening".': 'Selamat malam berarti "selamat malam".',
  'Terima kasih means "thank you", not a greeting.': 'Terima kasih berarti "terima kasih", bukan sapaan.',
  'Sama-sama means "you\'re welcome".': 'Sama-sama berarti "sama-sama".',
  "A smile in Indonesia can signal which of the following?": "Senyuman di Indonesia bisa menandakan hal berikut?",
  "Welcome, empathy, apology, or shyness, context matters":
    "Sambutan, empati, permintaan maaf, atau rasa malu, konteks penting",
  "A smile carries multiple meanings and must be read in context.":
    "Senyuman membawa banyak makna dan harus dibaca dalam konteks.",
  "Only happiness": "Hanya kebahagiaan",
  "Smiles are not limited to happiness.": "Senyuman tidak terbatas pada kebahagiaan.",
  Disrespect: "Tidak hormat",
  "A smile is not generally a sign of disrespect.": "Senyuman umumnya bukan tanda tidak hormat.",
  Anger: "Kemarahan",
  "Anger is rarely shown through smiling.": "Kemarahan jarang ditunjukkan melalui senyuman.",
  "How should you address an older man respectfully?": "Bagaimana cara menyapa laki-laki yang lebih tua dengan hormat?",
  "Pak before his name": "Pak sebelum namanya",
  "Pak (Bapak) is the respectful term for an older man.": "Pak (Bapak) adalah sebutan hormat untuk laki-laki yang lebih tua.",
  "Only his first name": "Hanya nama depannya",
  "Using only a first name with an elder can be impolite.": "Menggunakan hanya nama depan kepada yang lebih tua bisa terasa kurang sopan.",
  "Bu before his name": "Bu sebelum namanya",
  "Bu (Ibu) is used for older women, not men.": "Bu (Ibu) digunakan untuk perempuan yang lebih tua, bukan laki-laki.",
  "Maaf before his name": "Maaf sebelum namanya",
  'Maaf means "sorry", not a title.': 'Maaf berarti "maaf", bukan gelar.',
  'What does "gotong royong" describe?': 'Apa yang digambarkan "gotong royong"?',
  "Communal mutual assistance": "Bantuan timbal balik komunal",
  "Gotong royong is the spirit of shared community help.": "Gotong royong adalah semangat bantuan komunitas bersama.",
  "A formal greeting": "Sapaan formal",
  "It is not a greeting but a cultural value.": "Itu bukan sapaan melainkan nilai budaya.",
  "A type of food": "Sejenis makanan",
  "It is unrelated to food.": "Itu tidak berkaitan dengan makanan.",
  "A goodbye phrase": "Ungkapan perpisahan",
  "It is not a parting phrase.": "Itu bukan ungkapan perpisahan.",

  "School Life in South Korea": "Kehidupan Sekolah di Korea Selatan",
  "A Korean school day, from homeroom and lunch to the routines that shape year-group ties.": "Hari sekolah di Korea, dari jam wali kelas dan makan siang hingga rutinitas yang membentuk ikatan antarangkatan.",
  "School life in South Korea is often structured around a long day, clear routines, and strong year-group ties. Practices vary by school and region, but many students share a similar rhythm.": "Kehidupan sekolah di Korea Selatan sering tersusun dari hari yang panjang, rutinitas yang jelas, dan ikatan antarangkatan yang kuat. Praktiknya berbeda menurut sekolah dan daerah, tetapi banyak siswa memiliki irama yang mirip.",
  "Classes usually begin in the morning with a homeroom period, followed by a timetable of subjects and a lunch break. Many schools have uniforms and fixed classrooms, while some subjects move to special rooms. After school, clubs, tutoring, or private academies (hagwon) are common, especially in cities.": "Kelas biasanya dimulai pagi dengan jam wali kelas, lalu jadwal mata pelajaran dan istirahat makan siang. Banyak sekolah memiliki seragam dan ruang kelas tetap, sementara beberapa mata pelajaran berpindah ke ruang khusus. Setelah sekolah, klub, bimbingan belajar, atau akademi swasta (hagwon) umum ditemui, terutama di kota.",
  "Age and school year shape how students address one another. Older students are often called seonbae and younger ones hubae. Students commonly bow slightly when greeting a teacher or senior, and polite language is expected in formal settings.": "Usia dan tingkat kelas membentuk cara siswa menyapa satu sama lain. Siswa yang lebih tua sering disebut seonbae dan yang lebih muda hubae. Siswa umumnya membungkuk sedikit saat menyapa guru atau senior, dan bahasa sopan diharapkan dalam situasi formal.",
  "Follow the class timetable, greet teachers and seniors politely, and ask a classmate before borrowing supplies. Lunch and cleaning duties are often shared, so offering to help is a good way to join in.": "Ikuti jadwal kelas, sapa guru dan senior dengan sopan, dan minta izin teman sebelum meminjam alat tulis. Tugas makan siang dan kebersihan sering dibagi, jadi menawarkan bantuan adalah cara baik untuk ikut serta.",
  "School life values both achievement and group harmony. Learn the daily routine, use polite language, and respect year-group roles.": "Kehidupan sekolah menghargai prestasi sekaligus keharmonisan kelompok. Pelajari rutinitas harian, gunakan bahasa sopan, dan hormati peran antarangkatan.",
  "At Home in South Korea": "Kehidupan Rumah di Korea Selatan",
  "A South Korean home is often a place for family meals and quiet routines. Housing varies widely, from apartments to detached houses, but some everyday habits are common.": "Rumah Korea Selatan sering menjadi tempat makan bersama keluarga dan rutinitas yang tenang. Jenis hunian sangat beragam, dari apartemen hingga rumah sendiri, tetapi beberapa kebiasaan sehari-hari umum ditemui.",
  "Shoes are commonly removed at the entrance and replaced with indoor slippers. Many homes have underfloor heating (ondol), so people often sit and sleep on the floor. Shared rooms are kept tidy, and family members may move between them freely.": "Alas kaki umumnya dilepas di pintu masuk dan diganti sandal dalam ruangan. Banyak rumah memiliki pemanas lantai (ondol), sehingga orang sering duduk dan tidur di lantai. Ruang bersama dijaga rapi, dan anggota keluarga dapat bergerak bebas di antaranya.",
  "Meals are often served communally, with several dishes placed in the centre. Younger people commonly wait for elders to start, and it is polite to use both hands when giving or receiving something. Saying you enjoyed the meal is appreciated.": "Makanan sering disajikan bersama, dengan beberapa hidangan di tengah meja. Orang yang lebih muda umumnya menunggu yang lebih tua memulai, dan sopan menggunakan kedua tangan saat memberi atau menerima sesuatu. Mengatakan bahwa makanan enak sangat dihargai.",
  "Take off your shoes without being asked, greet the oldest person first, and wait to be shown where to sit. Offering to help with dishes is a friendly gesture, though the host may decline.": "Lepas alas kaki tanpa diminta, sapa orang tertua lebih dulu, dan tunggu sampai dipersilakan duduk. Menawarkan bantuan mencuci piring adalah gestur ramah, meskipun tuan rumah mungkin menolak.",
  "At home, respect is shown through small routines. Remove your shoes, greet elders first, and accept hospitality with both hands.": "Di rumah, rasa hormat ditunjukkan melalui rutinitas kecil. Lepas alas kaki, sapa yang lebih tua lebih dulu, dan terima keramahan dengan kedua tangan.",
  "Public manners, fast transport, and the shared habits of Korean neighbourhoods.": "Tata krama publik, transportasi cepat, dan kebiasaan bersama di lingkungan Korea.",
  "Community life in South Korea is shaped by dense cities, public transport, and a fast daily pace. Neighbours may not know one another well, but shared manners keep public spaces comfortable.": "Kehidupan komunitas di Korea Selatan dibentuk oleh kota yang padat, transportasi publik, dan ritme harian yang cepat. Tetangga mungkin tidak saling mengenal baik, tetapi tata krama bersama menjaga ruang publik tetap nyaman.",
  "Subways and buses are heavily used, and many people use a transit card. On public transport, seats for older passengers and people with disabilities are usually left free. Delivery services are fast and common, with packages often left at a lobby or door.": "Kereta bawah tanah dan bus banyak digunakan, dan banyak orang memakai kartu transportasi. Di transportasi publik, kursi untuk penumpang lanjut usia dan penyandang disabilitas biasanya dibiarkan kosong. Layanan pengiriman cepat dan umum, dengan paket sering diletakkan di lobi atau depan pintu.",
  "People commonly keep phone calls short and voices low on trains. Queues form at bus stops and counters. Recycling rules vary by district, so checking local signs matters. Convenience stores often serve as small meeting points.": "Orang umumnya menjaga panggilan telepon singkat dan suara rendah di kereta. Antrean terbentuk di halte dan loket. Aturan daur ulang berbeda menurut distrik, jadi memeriksa petunjuk setempat penting. Toko serba ada sering menjadi titik pertemuan kecil.",
  "Greet staff and neighbours briefly, follow queue and transit rules, and sort rubbish as local signs instruct. Joining a local class or club is a common way to meet people.": "Sapa staf dan tetangga secara singkat, ikuti aturan antrean dan transportasi, dan pilah sampah sesuai petunjuk setempat. Mengikuti kelas atau klub lokal adalah cara umum untuk bertemu orang.",
  "Community life runs on shared public manners. Be considerate on transport, follow local rules, and stay open to small exchanges.": "Kehidupan komunitas berjalan di atas tata krama publik bersama. Bersikaplah perhatian di transportasi, ikuti aturan lokal, dan terbuka terhadap percakapan kecil.",
  "Weather and Seasons in South Korea": "Cuaca dan Musim di Korea Selatan",
  "Four seasons, a summer rainy spell, and how daily life adapts to heat and cold.": "Empat musim, musim hujan musim panas, dan cara kehidupan sehari-hari beradaptasi dengan panas dan dingin.",
  "South Korea has four distinct seasons, with hot, humid summers and cold, dry winters. Conditions vary between coastal cities, inland areas, and the mountains.": "Korea Selatan memiliki empat musim yang jelas, dengan musim panas yang panas dan lembap serta musim dingin yang dingin dan kering. Kondisinya berbeda antara kota pesisir, daerah pedalaman, dan pegunungan.",
  "Spring is mild and often windy, with flowers blooming from late March. Summer brings heat, humidity, and a rainy season (jangma) in late June and July. Autumn is usually clear and cool. Winter is cold and dry, with snow more common in inland and mountainous areas.": "Musim semi sejuk dan sering berangin, dengan bunga bermekaran sejak akhir Maret. Musim panas membawa panas, kelembapan, dan musim hujan (jangma) pada akhir Juni dan Juli. Musim gugur biasanya cerah dan sejuk. Musim dingin dingin dan kering, dengan salju lebih umum di daerah pedalaman dan pegunungan.",
  "Many people check forecasts daily and carry a folding umbrella in summer. Air conditioning is common in summer, while floor heating and warm layers matter in winter. Fine dust can affect air quality on some spring days, and masks are sometimes worn.": "Banyak orang memeriksa prakiraan cuaca setiap hari dan membawa payung lipat pada musim panas. AC umum pada musim panas, sementara pemanas lantai dan pakaian hangat penting pada musim dingin. Debu halus dapat memengaruhi kualitas udara pada beberapa hari musim semi, dan masker kadang dipakai.",
  "Light layers for spring and autumn, breathable clothing for summer, and a warm coat for winter. An umbrella is useful in the rainy season, and comfortable shoes help on hilly streets.": "Lapisan ringan untuk musim semi dan gugur, pakaian breathable untuk musim panas, dan mantel hangat untuk musim dingin. Payung berguna pada musim hujan, dan sepatu nyaman membantu di jalan berbukit.",
  "Korea’s weather is seasonal and regional. Check the forecast, dress in layers, and prepare for both heat and cold.": "Cuaca Korea bersifat musiman dan regional. Periksa prakiraan, berpakaian berlapis, dan bersiaplah untuk panas maupun dingin.",
  "What Makes South Korea Distinct": "Hal Unik dari Korea Selatan",
  "Fast internet, late-night cafes, and a language that changes with age and relationship.": "Internet cepat, kafe larut malam, dan bahasa yang berubah menurut usia dan hubungan.",
  "Some everyday features of South Korea stand out: fast internet, late-opening cafes, convenient delivery, and a language that changes with age and relationship.": "Beberapa ciri sehari-hari Korea Selatan menonjol: internet cepat, kafe yang buka larut, pengiriman yang praktis, dan bahasa yang berubah menurut usia dan hubungan.",
  "Convenience stores are everywhere and often include seating. Food delivery is common and can arrive quickly. Many cafes stay open late, and studying or working in cafes is normal. Online services are deeply integrated into daily life.": "Toko serba ada ada di mana-mana dan sering menyediakan tempat duduk. Pengiriman makanan umum dan bisa tiba dengan cepat. Banyak kafe buka larut, dan belajar atau bekerja di kafe adalah hal normal. Layanan online sangat terintegrasi dalam kehidupan sehari-hari.",
  "Dense cities, competition, and a strong service culture help explain these habits. They are not universal, and rural life can feel very different from Seoul or Busan.": "Kota yang padat, persaingan, dan budaya layanan yang kuat membantu menjelaskan kebiasaan ini. Semua itu tidak universal, dan kehidupan pedesaan bisa terasa sangat berbeda dari Seoul atau Busan.",
  "Notice how people address one another and which register they use. Ask before taking photos of people or private spaces, and follow local signs in shared areas.": "Perhatikan cara orang menyapa dan ragam bahasa yang mereka gunakan. Minta izin sebelum memotret orang atau ruang pribadi, dan ikuti petunjuk setempat di area bersama.",
  "South Korea’s distinctiveness is practical and fast-moving. Notice the routines, respect age and relationship, and avoid treating one city as the whole country.": "Ciri khas Korea Selatan bersifat praktis dan cepat berubah. Perhatikan rutinitas, hormati usia dan hubungan, dan jangan menganggap satu kota sebagai seluruh negara.",
  "School Life in the UK": "Kehidupan Sekolah di Britania Raya",
  "What a UK school day looks like, and the courtesies that keep it moving.": "Gambaran hari sekolah di Britania Raya dan kesopanan yang menjaga kelancarannya.",
  "School life in the UK varies across England, Scotland, Wales, and Northern Ireland. Most students attend school from around age five to sixteen or eighteen, but routines and uniforms differ by school.": "Kehidupan sekolah di Britania Raya berbeda di Inggris, Skotlandia, Wales, dan Irlandia Utara. Sebagian besar siswa bersekolah dari usia sekitar lima hingga enam belas atau delapan belas tahun, tetapi rutinitas dan seragam berbeda menurut sekolah.",
  "The day usually starts in the morning and ends in the afternoon, with a timetable of subjects and a lunch break. Many schools have a tutor or form group that meets regularly. Uniforms are common in many schools, though not all. After-school clubs and sports are often available.": "Hari sekolah biasanya dimulai pagi dan berakhir sore, dengan jadwal mata pelajaran dan istirahat makan siang. Banyak sekolah memiliki tutor atau kelompok form yang bertemu secara rutin. Seragam umum di banyak sekolah, meskipun tidak semua. Klub dan olahraga setelah sekolah sering tersedia.",
  "Students usually address teachers as Mr, Mrs, Miss, or Ms, sometimes with a surname. In some schools, first names are used. Politeness words such as please, thank you, and sorry are part of daily classroom interaction.": "Siswa biasanya menyapa guru dengan Mr, Mrs, Miss, atau Ms, kadang disertai nama belakang. Di beberapa sekolah, nama depan digunakan. Kata sopan seperti please, thank you, dan sorry menjadi bagian interaksi kelas sehari-hari.",
  "Arrive on time, follow the school’s uniform and phone rules, and ask before leaving the room. Joining a club or team is a good way to meet people. If you are unsure what to do, ask a tutor or classmate.": "Datang tepat waktu, ikuti aturan seragam dan ponsel sekolah, dan minta izin sebelum meninggalkan ruangan. Bergabung dengan klub atau tim adalah cara baik untuk bertemu orang. Jika ragu, tanyakan kepada tutor atau teman sekelas.",
  "School life values independence and courtesy. Learn the school’s routines, use polite language, and take part in what is offered.": "Kehidupan sekolah menghargai kemandirian dan kesopanan. Pelajari rutinitas sekolah, gunakan bahasa sopan, dan ikuti kegiatan yang ditawarkan.",
  "At Home in the UK": "Kehidupan Rumah di Britania Raya",
  "Tea, shared space, and the small courtesies of a British home.": "Teh, ruang bersama, dan kesopanan kecil di rumah Britania Raya.",
  "A UK home can be a house, flat, or shared accommodation. Daily life varies by region and family, but a few habits are common.": "Rumah di Britania Raya bisa berupa rumah, flat, atau akomodasi bersama. Kehidupan sehari-hari berbeda menurut daerah dan keluarga, tetapi beberapa kebiasaan umum ditemui.",
  "Many people keep shoes on indoors, though households differ, so follow your host. Homes often have a kitchen, living room, and garden or outdoor space. Central heating is common, and many people keep rooms cooler than visitors expect.": "Banyak orang tetap memakai alas kaki di dalam rumah, meskipun tiap rumah tangga berbeda, jadi ikuti tuan rumah. Rumah sering memiliki dapur, ruang tamu, dan taman atau ruang luar. Pemanas sentral umum, dan banyak orang menjaga ruangan lebih sejuk daripada yang diperkirakan tamu.",
  "Tea and coffee are common offers, and accepting a drink is a simple way to be sociable. Meals may be informal, with people serving themselves. Saying please and thank you matters, and offering to help with dishes is polite.": "Teh dan kopi sering ditawarkan, dan menerima minuman adalah cara sederhana untuk bersosialisasi. Makan bisa informal, dengan orang mengambil sendiri. Mengucapkan please dan thank you penting, dan menawarkan bantuan mencuci piring adalah hal sopan.",
  "Ask whether to remove your shoes, wait to be shown where to sit, and accept a drink if you are comfortable. Keep conversation light at first, and thank your host when you leave.": "Tanyakan apakah alas kaki perlu dilepas, tunggu dipersilakan duduk, dan terima minuman jika kamu nyaman. Jaga percakapan tetap ringan pada awalnya, dan berterima kasih kepada tuan rumah saat pergi.",
  "At home, small courtesies matter. Follow your host’s habits, accept hospitality graciously, and use please and thank you.": "Di rumah, kesopanan kecil penting. Ikuti kebiasaan tuan rumah, terima keramahan dengan baik, dan gunakan please dan thank you.",
  "Queues, local habits, and the quiet rules of shared British spaces.": "Antrean, kebiasaan lokal, dan aturan tenang di ruang bersama Britania Raya.",
  "Community life in the UK is varied. Cities are busy and diverse, while smaller towns and villages may have closer neighbourly networks. Shared manners often keep public spaces calm.": "Kehidupan komunitas di Britania Raya beragam. Kota sibuk dan beragam, sementara kota kecil dan desa mungkin memiliki jaringan tetangga yang lebih dekat. Tata krama bersama sering menjaga ruang publik tetap tenang.",
  "Queuing is a strong norm at buses, shops, and counters. People commonly say please, thank you, and sorry in brief exchanges. On public transport, conversations are usually quiet, and priority seats are left for those who need them.": "Mengantre adalah norma kuat di bus, toko, dan loket. Orang umumnya mengatakan please, thank you, dan sorry dalam percakapan singkat. Di transportasi publik, percakapan biasanya pelan, dan kursi prioritas dibiarkan untuk yang membutuhkan.",
  "Pubs, cafes, libraries, and community centres often act as meeting places. Local councils run services such as rubbish collection, and recycling rules differ by area. Volunteering and local clubs are common ways to meet people.": "Pub, kafe, perpustakaan, dan pusat komunitas sering menjadi tempat bertemu. Dewan lokal menjalankan layanan seperti pengangkutan sampah, dan aturan daur ulang berbeda menurut daerah. Menjadi relawan dan klub lokal adalah cara umum untuk bertemu orang.",
  "Greet shop staff, wait your turn in a queue, and follow local signs. A brief comment about the weather is a normal way to start a conversation. Joining a local group can help you settle in.": "Sapa staf toko, tunggu giliran dalam antrean, dan ikuti petunjuk setempat. Komentar singkat tentang cuaca adalah cara normal memulai percakapan. Bergabung dengan kelompok lokal dapat membantu kamu beradaptasi.",
  "Community life runs on small courtesies and local habits. Queue, say please and thank you, and take part at your own pace.": "Kehidupan komunitas berjalan di atas kesopanan kecil dan kebiasaan lokal. Antre, ucapkan please dan thank you, dan ikut serta sesuai ritme kamu.",
  "Weather and Seasons in the UK": "Cuaca dan Musim di Britania Raya",
  "Changeable weather, four seasons, and how to dress for a day outdoors.": "Cuaca yang berubah-ubah, empat musim, dan cara berpakaian untuk aktivitas di luar.",
  "The UK has four seasons, but the weather can change quickly. Rain is common, and conditions differ between the south, the north, coasts, and hills.": "Britania Raya memiliki empat musim, tetapi cuaca bisa berubah cepat. Hujan umum, dan kondisinya berbeda antara selatan, utara, pesisir, dan perbukitan.",
  "Spring is mild and changeable, with longer days. Summer can be warm, though heatwaves are usually short. Autumn is often cool and windy. Winter is cold and wet, with snow more common in northern and upland areas.": "Musim semi sejuk dan berubah-ubah, dengan siang yang lebih panjang. Musim panas bisa hangat, meskipun gelombang panas biasanya singkat. Musim gugur sering sejuk dan berangin. Musim dingin dingin dan basah, dengan salju lebih umum di daerah utara dan dataran tinggi.",
  "Many people check a forecast before going out and carry an umbrella or waterproof jacket. Layers are useful because temperatures can shift during the day. Indoor heating is common in winter.": "Banyak orang memeriksa prakiraan sebelum keluar dan membawa payung atau jaket tahan air. Lapisan pakaian berguna karena suhu bisa berubah sepanjang hari. Pemanas dalam ruangan umum pada musim dingin.",
  "A waterproof layer, comfortable shoes, and clothes you can layer. A compact umbrella is useful year-round. In winter, add a warm coat, hat, and gloves.": "Lapisan tahan air, sepatu nyaman, dan pakaian yang bisa dilapisi. Payung lipat berguna sepanjang tahun. Pada musim dingin, tambahkan mantel hangat, topi, dan sarung tangan.",
  "UK weather is changeable rather than extreme. Check the forecast, dress in layers, and keep a waterproof layer nearby.": "Cuaca Britania Raya lebih berubah-ubah daripada ekstrem. Periksa prakiraan, berpakaian berlapis, dan simpan lapisan tahan air di dekat kamu.",
  "What Makes the UK Distinct": "Hal Unik dari Britania Raya",
  "Queuing, understatement, regional accents, and the everyday details visitors notice.": "Antrean, cara bicara yang tidak berlebihan, aksen daerah, dan detail sehari-hari yang diperhatikan pengunjung.",
  "Some everyday features of the UK often surprise visitors: the importance of queuing, understated humour, regional accents, and a strong tea culture.": "Beberapa ciri sehari-hari Britania Raya sering menarik perhatian pengunjung: pentingnya mengantre, humor yang tidak berlebihan, aksen daerah, dan budaya teh yang kuat.",
  "People often use indirect language. \"Not bad\" can mean good, and \"a bit of a problem\" can mean a serious one. Tea is a common social offer, and pubs often serve as community spaces. Regional identities and accents are strong.": "Orang sering menggunakan bahasa tidak langsung. \"Not bad\" bisa berarti bagus, dan \"a bit of a problem\" bisa berarti masalah serius. Teh adalah tawaran sosial yang umum, dan pub sering menjadi ruang komunitas. Identitas dan aksen daerah sangat kuat.",
  "These habits come from a long history of local institutions, dense urban life, and a preference for politeness. They are not uniform: London, rural Wales, and the Scottish Highlands can feel very different.": "Kebiasaan ini berasal dari sejarah panjang institusi lokal, kehidupan kota yang padat, dan preferensi pada kesopanan. Semuanya tidak seragam: London, pedesaan Wales, dan Dataran Tinggi Skotlandia bisa terasa sangat berbeda.",
  "Listen for tone and understatement, queue without crowding, and ask before assuming. A light, self-deprecating joke is often welcome, but avoid sensitive topics with people you have just met.": "Dengarkan nada dan cara bicara yang tidak berlebihan, antre tanpa berdesakan, dan tanyakan sebelum berasumsi. Lelucon ringan tentang diri sendiri sering diterima, tetapi hindari topik sensitif dengan orang yang baru dikenal.",
  "The UK’s distinctiveness is local and understated. Notice the courtesies, listen for tone, and avoid treating one region as the whole country.": "Ciri khas Britania Raya bersifat lokal dan tidak mencolok. Perhatikan kesopanan, dengarkan nada, dan jangan menganggap satu daerah sebagai seluruh negara.",
  "Entering and sharing space": "Masuk dan berbagi ruang",
  "Meals and family": "Makan dan keluarga",
  "Meals and hospitality": "Makan dan keramahan",
  "Getting around": "Berpergian",
  "Public manners": "Tata krama di ruang publik",
  "Local life": "Kehidupan lokal",
  "A Visit to a Friend's Home": "Berkunjung ke Rumah Teman",
  "You are visiting an Indonesian classmate's home for the first time. Her family welcomes you at the door. How will you respond?": "Kamu berkunjung ke rumah teman sekelas Indonesia untuk pertama kali. Keluarganya menyambut kamu di pintu. Bagaimana kamu merespons?",
  "Dewi opens the door and smiles. Her mother is standing just in front of her.": "Dewi membuka pintu dan tersenyum. Ibunya berdiri tepat di depannya.",
  "Say \"Permisi\" and greet Dewi's mother first with a smile.": "Ucapkan \"Permisi\" dan sapa ibu Dewi lebih dulu dengan senyum.",
  "Greeting the oldest person first fits many Indonesian homes. \"Permisi\" also acknowledges that you are entering someone's space.": "Menyapa orang tertua lebih dulu sesuai dengan banyak rumah Indonesia. \"Permisi\" juga menunjukkan bahwa kamu memasuki ruang milik orang lain.",
  "Say \"Hi, Dewi!\" and walk straight in.": "Katakan \"Hai, Dewi!\" dan langsung masuk.",
  "Friendly, but greeting the mother first shows respect. Walking in without being invited may feel abrupt.": "Ramah, tetapi menyapa ibu lebih dulu menunjukkan rasa hormat. Masuk tanpa dipersilakan bisa terasa mendadak.",
  "Wait outside and call Dewi's name.": "Tunggu di luar dan panggil nama Dewi.",
  "Waiting is polite, but a simple greeting at the door is usually expected. Calling out may feel informal.": "Menunggu itu sopan, tetapi sapaan sederhana di pintu biasanya diharapkan. Memanggil nama bisa terasa informal.",
  "Dewi's mother offers you a plate of snacks and a glass of tea.": "Ibu Dewi menawarkan sepiring camilan dan segelas teh.",
  "Take a little, say \"Terima kasih\", and wait for others before eating.": "Ambil sedikit, ucapkan \"Terima kasih\", dan tunggu yang lain sebelum makan.",
  "Accepting a little is a graceful way to receive hospitality. Waiting for others also respects the shared meal.": "Menerima sedikit adalah cara anggun menerima keramahan. Menunggu orang lain juga menghormati makan bersama.",
  "Say \"No, thank you\" and explain that you are not hungry.": "Katakan \"Tidak, terima kasih\" dan jelaskan bahwa kamu belum lapar.",
  "Refusing outright can feel abrupt in many Indonesian homes. Accepting a little is often a polite middle ground.": "Menolak langsung bisa terasa mendadak di banyak rumah Indonesia. Menerima sedikit sering menjadi jalan tengah yang sopan.",
  "After a while, you prepare to leave. Dewi and her mother walk you to the door.": "Setelah beberapa waktu, kamu bersiap pergi. Dewi dan ibunya mengantar kamu ke pintu.",
  "Thank them both and say \"Terima kasih atas keramahannya.\"": "Terima kasih kepada keduanya dan ucapkan \"Terima kasih atas keramahannya.\"",
  "A specific thank-you for their hospitality leaves a warm impression and acknowledges the effort they made.": "Ucapan terima kasih yang spesifik atas keramahan mereka meninggalkan kesan hangat dan menghargai usaha mereka.",
  "Wave and leave quickly.": "Melambaikan tangan dan cepat pergi.",
  "A quick wave is friendly, but a short thank-you gives the visit a clearer and more respectful ending.": "Melambaikan tangan itu ramah, tetapi ucapan terima kasih singkat memberi akhir kunjungan yang lebih jelas dan hormat.",
  "Ask if you can come again sometime.": "Tanyakan apakah kamu boleh datang lagi kapan-kapan.",
  "This is warm and shows interest, especially when paired with thanks. Let your host set the pace for a future visit.": "Ini hangat dan menunjukkan minat, terutama jika disertai terima kasih. Biarkan tuan rumah menentukan ritme kunjungan berikutnya.",
  "First Week at a Korean School": "Minggu Pertama di Sekolah Korea",
  "You have just transferred to a Korean high school. The corridors are busy and you are still learning the routines. How will you respond?": "Kamu baru pindah ke SMA Korea. Koridor sibuk dan kamu masih mempelajari rutinitasnya. Bagaimana kamu merespons?",
  "A student one year above you stops in the corridor and says hello.": "Seorang siswa satu tingkat di atas kamu berhenti di koridor dan menyapa.",
  "Bow slightly and say \"안녕하세요\" (Annyeonghaseyo).": "Membungkuk sedikit dan ucapkan \"안녕하세요\" (Annyeonghaseyo).",
  "A slight bow with the polite greeting fits a school setting and shows respect for an older student.": "Membungkuk sedikit dengan sapaan sopan sesuai suasana sekolah dan menunjukkan rasa hormat kepada siswa yang lebih tua.",
  "Say \"안녕\" (Annyeong) and keep walking.": "Ucapkan \"안녕\" (Annyeong) dan terus berjalan.",
  "The casual greeting is fine with close friends, but it can feel too familiar with a senior you have just met.": "Sapaan santai cocok dengan teman dekat, tetapi bisa terasa terlalu akrab dengan senior yang baru dikenal.",
  "Look down and pretend not to see her.": "Menunduk dan berpura-pura tidak melihatnya.",
  "Avoiding a direct greeting may seem dismissive. A brief acknowledgment is usually easier for both people.": "Menghindari sapaan langsung bisa membuat orang merasa tidak diperhatikan. Balasan singkat biasanya lebih nyaman bagi kedua pihak.",
  "In class, the teacher asks whether everyone understands the new grammar point.": "Di kelas, guru bertanya apakah semua orang memahami tata bahasa baru.",
  "Raise your hand and say \"다시 한 번 말씀해 주시겠어요?\" (Das-i han beon malsseumhae jusigesseoyo?).": "Angkat tangan dan ucapkan \"다시 한 번 말씀해 주시겠어요?\" (Das-i han beon malsseumhae jusigesseoyo?).",
  "Asking politely for a repeat is clear and respectful. It shows you are paying attention rather than pretending to understand.": "Meminta pengulangan dengan sopan itu jelas dan hormat. Ini menunjukkan kamu memperhatikan, bukan berpura-pura paham.",
  "Stay silent and hope someone else asks.": "Diam dan berharap orang lain bertanya.",
  "Staying silent avoids attention, but it can leave you further behind. A short question is usually welcome.": "Diam menghindari perhatian, tetapi bisa membuat kamu semakin tertinggal. Pertanyaan singkat biasanya diterima.",
  "Say \"No\" and shrug.": "Katakan \"Tidak\" dan mengangkat bahu.",
  "The answer is honest, but the tone is abrupt. Adding a polite request for help makes the same point more smoothly.": "Jawabannya jujur, tetapi nadanya mendadak. Menambahkan permintaan bantuan yang sopan membuat maksud yang sama lebih halus.",
  "At lunch, Minji invites you to sit with her friends. The food is already on the table.": "Saat makan siang, Minji mengajak kamu duduk bersama teman-temannya. Makanan sudah tersedia di meja.",
  "Wait for the older students to start, then say \"잘 먹겠습니다\" (Jal meokgesseumnida).": "Tunggu siswa yang lebih tua memulai, lalu ucapkan \"잘 먹겠습니다\" (Jal meokgesseumnida).",
  "Waiting for elders and saying the meal phrase are small habits that signal respect and shared understanding.": "Menunggu yang lebih tua dan mengucapkan ungkapan makan adalah kebiasaan kecil yang menunjukkan hormat dan pemahaman bersama.",
  "Start eating immediately so the food does not get cold.": "Langsung makan agar makanan tidak dingin.",
  "Practical, but waiting briefly for the group is usually expected. It costs little and helps everyone feel included.": "Praktis, tetapi menunggu sebentar untuk kelompok biasanya diharapkan. Tidak banyak biayanya dan membantu semua merasa dilibatkan.",
  "Ask Minji politely what the dishes are before eating.": "Tanya Minji dengan sopan apa nama hidangannya sebelum makan.",
  "Curiosity is welcome and asking is a good way to learn. Pair it with the meal phrase and you are on solid ground.": "Rasa ingin tahu diterima dan bertanya adalah cara baik untuk belajar. Padukan dengan ungkapan makan, dan kamu berada di jalur yang tepat.",
  "A Neighbour's Invitation": "Undangan Tetangga",
  "You have just moved into a flat in a British town. A neighbour greets you outside and invites you in for tea. How will you respond?": "Kamu baru pindah ke flat di kota Britania Raya. Seorang tetangga menyapa di luar dan mengajak kamu masuk untuk minum teh. Bagaimana kamu merespons?",
  "Your neighbour Sarah smiles and says, \"You alright?\"": "Tetangga kamu, Sarah, tersenyum dan berkata, \"You alright?\"",
  "Smile and say, \"Yeah, thanks, you?\"": "Tersenyum dan katakan, \"Ya, terima kasih, kamu?\"",
  "In casual British small talk, \"You alright?\" usually works as a greeting rather than a medical question. A short reply keeps the exchange easy.": "Dalam obrolan ringan Britania, \"You alright?\" biasanya berfungsi sebagai sapaan, bukan pertanyaan medis. Jawaban singkat menjaga percakapan tetap mudah.",
  "Explain your recent health problems in detail.": "Menjelaskan masalah kesehatan terbaru kamu secara detail.",
  "The question is usually a light greeting. A detailed answer can feel heavier than the moment invites.": "Pertanyaan itu biasanya sapaan ringan. Jawaban detail bisa terasa lebih berat daripada suasana yang diundang.",
  "Nod and walk away.": "Mengangguk dan berjalan pergi.",
  "A nod is polite, but a brief reply is expected. Walking away can seem cold even when you mean no harm.": "Mengangguk itu sopan, tetapi jawaban singkat diharapkan. Berjalan pergi bisa terasa kurang hangat meskipun kamu tidak bermaksud demikian.",
  "Inside, Sarah asks, \"Cup of tea?\"": "Di dalam, Sarah bertanya, \"Cup of tea?\"",
  "Say, \"That'd be lovely, thanks.\"": "Katakan, \"Kedengarannya enak, terima kasih.\"",
  "Accepting a drink is a simple way to be sociable. The warm phrase matches the informal tone of the offer.": "Menerima minuman adalah cara sederhana untuk bersosialisasi. Ungkapan hangat itu sesuai dengan nada informal tawaran.",
  "Say, \"No, I don't drink tea,\" and change the subject.": "Katakan, \"Tidak, saya tidak minum teh,\" dan ganti topik.",
  "Declining is fine, but a softer reply such as \"I'm alright, thanks\" keeps the hospitality feeling warm.": "Menolak itu boleh, tetapi jawaban yang lebih lembut seperti \"Saya tidak apa-apa, terima kasih\" menjaga keramahan tetap hangat.",
  "You finish your tea and get ready to leave.": "Kamu menghabiskan teh dan bersiap pergi.",
  "Say, \"Thanks for the tea, see you soon.\"": "Katakan, \"Terima kasih tehnya, sampai jumpa.\"",
  "A specific thank-you and a friendly goodbye leave the visit on a warm note without overstaying.": "Ucapan terima kasih yang spesifik dan perpisahan ramah meninggalkan kesan hangat tanpa berlama-lama.",
  "Say, \"Goodbye,\" and close the door behind you.": "Katakan, \"Selamat tinggal,\" dan tutup pintu di belakang kamu.",
  "The words are polite, but the exit feels abrupt. A short thank-you makes the same departure feel much friendlier.": "Kata-katanya sopan, tetapi cara pergi terasa mendadak. Ucapan terima kasih singkat membuat perpisahan yang sama terasa jauh lebih ramah.",
  "Ask if she wants to come to your flat tomorrow.": "Tanyakan apakah dia ingin datang ke flat kamu besok.",
  "This is friendly and shows interest. Let Sarah respond in her own time, and keep the invitation low-pressure.": "Ini ramah dan menunjukkan minat. Biarkan Sarah merespons dengan waktunya sendiri, dan jaga undangan tetap santai.",
  "School & Social Life, Korean Checkpoint": "Kehidupan Sekolah & Sosial, Pos Pemeriksaan Korea",
  "Check your understanding of Korean greetings, honorifics, and school routines.": "Uji pemahamanmu tentang sapaan Korea, honorifik, dan rutinitas sekolah.",
  "Which greeting is the polite default when meeting a teacher or senior?": "Sapaan mana yang menjadi default sopan saat bertemu guru atau senior?",
  "Annyeonghaseyo is the polite greeting used in most formal and unfamiliar situations.": "Annyeonghaseyo adalah sapaan sopan yang digunakan dalam sebagian besar situasi formal dan belum akrab.",
  "Annyeong is casual and is normally used with close friends or people younger than you.": "Annyeong bersifat santai dan biasanya digunakan dengan teman dekat atau orang yang lebih muda.",
  "This phrase is said before a meal, not as a greeting.": "Ungkapan ini diucapkan sebelum makan, bukan sebagai sapaan.",
  "This is a goodbye phrase said to someone who is staying.": "Ini adalah ungkapan perpisahan yang diucapkan kepada orang yang tetap tinggal.",
  "What does the title \"seonbae\" refer to?": "Apa yang dimaksud dengan sebutan \"seonbae\"?",
  "An older student or colleague": "Siswa atau rekan yang lebih tua",
  "Seonbae describes someone with more experience or a higher year, while hubae is the younger counterpart.": "Seonbae menggambarkan seseorang dengan lebih banyak pengalaman atau tingkat lebih tinggi, sedangkan hubae adalah pasangan yang lebih muda.",
  "A younger student": "Siswa yang lebih muda",
  "The younger counterpart is called hubae.": "Pasangan yang lebih muda disebut hubae.",
  "A teacher": "Seorang guru",
  "Teachers are usually addressed as seonsaengnim.": "Guru biasanya disapa seonsaengnim.",
  "A shop owner": "Pemilik toko",
  "The word is about seniority in a school or workplace, not a shop role.": "Kata ini tentang senioritas di sekolah atau tempat kerja, bukan peran di toko.",
  "You are unsure whether to use formal or casual Korean with a new classmate. What is the safer choice?": "Kamu ragu apakah harus menggunakan bahasa Korea formal atau santai dengan teman sekelas baru. Pilihan mana yang lebih aman?",
  "Use the polite form until the other person invites a more casual tone": "Gunakan bentuk sopan sampai orang lain mengajak nada yang lebih santai",
  "Starting politely shows respect and leaves room to become closer later.": "Memulai dengan sopan menunjukkan rasa hormat dan memberi ruang untuk menjadi lebih akrab nanti.",
  "Use casual speech immediately to seem friendly": "Langsung gunakan bahasa santai agar terlihat ramah",
  "Casual speech too early can feel presumptuous, especially with an older classmate.": "Bahasa santai terlalu awal bisa terasa terlalu akrab, terutama dengan teman sekelas yang lebih tua.",
  "Mix both forms in every sentence": "Campur kedua bentuk dalam setiap kalimat",
  "Switching without a reason can confuse the listener.": "Berganti tanpa alasan bisa membingungkan lawan bicara.",
  "Silence can be read as disinterest rather than politeness.": "Diam bisa disalahartikan sebagai kurang berminat, bukan sebagai kesopanan.",
  "Which phrase is commonly said before starting a meal?": "Ungkapan mana yang umum diucapkan sebelum mulai makan?",
  "It expresses thanks for the food and is commonly said before eating.": "Ungkapan ini menyatakan terima kasih atas makanan dan umum diucapkan sebelum makan.",
  "This is a greeting, not a meal phrase.": "Ini sapaan, bukan ungkapan makan.",
  "This means thank you, but it is not the usual phrase before a meal.": "Ini berarti terima kasih, tetapi bukan ungkapan biasa sebelum makan.",
  "This is a goodbye said to someone who is leaving.": "Ini perpisahan yang diucapkan kepada orang yang pergi.",
  "Everyday Communication, British Checkpoint": "Komunikasi Sehari-hari, Pos Pemeriksaan Britania",
  "Check your understanding of British small talk, understatement, and everyday courtesy.": "Uji pemahamanmu tentang obrolan ringan Britania, cara bicara yang tidak berlebihan, dan kesopanan sehari-hari.",
  "What does \"You alright?\" usually mean in casual British small talk?": "Apa arti \"You alright?\" biasanya dalam obrolan ringan Britania?",
  "A friendly greeting": "Sapaan ramah",
  "It usually works like \"hello\" or \"how are you?\" rather than a request for a medical update.": "Biasanya berfungsi seperti \"halo\" atau \"apa kabar?\", bukan permintaan kabar medis.",
  "A serious medical question": "Pertanyaan medis serius",
  "The tone is normally light and conversational.": "Nadanya biasanya ringan dan percakapan.",
  "An invitation to dinner": "Undangan makan malam",
  "It is a greeting, not a specific invitation.": "Ini sapaan, bukan undangan khusus.",
  "A complaint about noise": "Keluhan tentang kebisingan",
  "The phrase is not usually a complaint.": "Ungkapan ini biasanya bukan keluhan.",
  "If someone says \"Not bad\", they often mean:": "Jika seseorang berkata \"Not bad\", mereka sering berarti:",
  "Quite good": "Cukup bagus",
  "British understatement can make a positive answer sound more muted than it is.": "Cara bicara khas Britania yang tidak berlebihan bisa membuat jawaban positif terdengar lebih lembut daripada maksud sebenarnya.",
  "Very bad": "Sangat buruk",
  "That would usually be expressed more directly.": "Itu biasanya diungkapkan lebih langsung.",
  "They are angry": "Mereka marah",
  "Tone and context matter, but \"not bad\" is often positive.": "Nada dan konteks penting, tetapi \"not bad\" sering positif.",
  "They did not hear you": "Mereka tidak mendengar kamu",
  "The phrase is an answer, not a request to repeat.": "Ungkapan itu adalah jawaban, bukan permintaan untuk mengulang.",
  "What does \"Cheers\" commonly mean in everyday British speech?": "Apa arti \"Cheers\" yang umum dalam percakapan sehari-hari Britania?",
  "Thanks": "Terima kasih",
  "It is a common informal way to say thank you, especially for small things.": "Ini cara informal yang umum untuk berterima kasih, terutama untuk hal kecil.",
  "Only goodbye": "Hanya selamat tinggal",
  "It can be used when parting, but it also means thanks.": "Bisa digunakan saat berpisah, tetapi juga berarti terima kasih.",
  "Please": "Tolong",
  "Please is a different word and a different social move.": "Please adalah kata dan tindakan sosial yang berbeda.",
  "Sorry": "Maaf",
  "Sorry is not the usual meaning of cheers.": "Maaf bukan arti umum dari cheers.",
  "Someone says, \"It's a bit of a problem.\" What might they mean?": "Seseorang berkata, \"It's a bit of a problem.\" Apa yang mungkin mereka maksud?",
  "It may be a serious problem": "Itu mungkin masalah serius",
  "Understatement can soften a serious message. Listen for tone and ask for details if needed.": "Cara bicara yang tidak berlebihan bisa melembutkan pesan serius. Dengarkan nadanya dan tanyakan detail jika perlu.",
  "It is a tiny problem": "Itu masalah kecil",
  "The phrase can be deliberately understated, so do not assume it is small.": "Ungkapan itu bisa sengaja disampaikan lebih ringan, jadi jangan langsung menganggapnya tidak penting.",
  "They are joking": "Mereka bercanda",
  "It may be serious. Context and tone decide.": "Bisa jadi serius. Konteks dan nada yang menentukan.",
  "They have already solved it": "Mereka sudah menyelesaikannya",
  "The phrase describes a problem, not a solution.": "Ungkapan itu menggambarkan masalah, bukan solusi.",
  "Selamat pagi": "Selamat pagi",
  "Selamat malam": "Selamat malam",
  "Terima kasih": "Terima kasih",
  "Sama-sama": "Sama-sama",
  "Welcome, empathy, apology, or shyness — context matters": "Sambutan, empati, permintaan maaf, atau rasa malu — konteks penting",
  "Meeting New People — Indonesian Checkpoint": "Bertemu Orang Baru, Pos Pemeriksaan Indonesia",

  "Shoes, shared meals, and the quiet routines that shape a Korean home.": "Alas kaki, makan bersama, dan rutinitas tenang yang membentuk rumah Korea.",
  "Teacher": "Guru",
  "안녕하세요 (Annyeonghaseyo)": "안녕하세요 (Annyeonghaseyo)",
  "안녕 (Annyeong)": "안녕 (Annyeong)",
  "잘 먹겠습니다 (Jal meokgesseumnida)": "잘 먹겠습니다 (Jal meokgesseumnida)",
  "안녕히 계세요 (Annyeonghi gyeseyo)": "안녕히 계세요 (Annyeonghi gyeseyo)",
  "감사합니다 (Gamsahamnida)": "감사합니다 (Gamsahamnida)",
  "안녕히 가세요 (Annyeonghi gaseyo)": "안녕히 가세요 (Annyeonghi gaseyo)",

  // -- Achievements -------------------------------------------------------------
  "First Steps": "Langkah Pertama",
  "Complete your first lesson.": "Selesaikan pelajaran pertamamu.",
  "Getting Serious": "Mulai Serius",
  "Complete five lessons across any culture.": "Selesaikan lima pelajaran di budaya mana pun.",
  "Journey Complete": "Perjalanan Selesai",
  "Finish your first full journey.": "Selesaikan perjalanan penuh pertamamu.",
  "In Their Shoes": "Di Sepatu Mereka",
  "Complete a branching scenario.": "Selesaikan simulasi bercabang.",
  "Checked In": "Hadir",
  "Pass your first quiz.": "Lulus kuis pertamamu.",
  Explorer: "Penjelajah",
  "Reach level 5.": "Capai level 5.",
  "Dedicated Learner": "Pembelajar Berdedikasi",
  "Earn 1,000 XP in total.": "Kumpulkan total 1.000 XP.",

  // Cross-Cultural Challenge achievements (name keys reuse explorer titles above)
  "Complete your first Cross-Cultural Challenge.": "Selesaikan Tantangan Lintas Budaya pertamamu.",
  "Complete three Cross-Cultural Challenges.": "Selesaikan tiga Tantangan Lintas Budaya.",
  "Two Cultures Open": "Dua Budaya Terbuka",
  "Complete the required Culture Paths of two countries.": "Selesaikan Perjalanan Budaya wajib di dua negara.",
};

/** Newer Indonesia/Japan catalog copy, kept separate for easy review. */
const id: Record<string, string> = { ...baseId, ...idExtra, ...moduleId, ...idFeeds };

/**
 * Category namespace (some category names double as journey titles with
 * different translations).
 */
const catId: Record<string, string> = {
  "First Meeting": "Pertemuan Pertama",
  "School Life": "Kehidupan Sekolah",
  Dining: "Makan Bersama",
  Shopping: "Berbelanja",
  "Visiting Someone": "Bertamu",
  "Everyday Communication": "Komunikasi Sehari-hari",
};

/** Translate a category name to Indonesian; anything else passes through. */
export function txCat(value: string | null | undefined, locale: Locale): string {
  if (value == null) return "";
  if (locale !== "id") return value;
  return catId[value] ?? value;
}

/**
 * Normalize characters that drift between seeder versions (em-dash vs
 * comma, curly vs straight quotes, trailing whitespace) so lookups still
 * match old DB rows.
 */
function normalize(s: string): string {
  return s
    .trim()
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
}

const idNorm = new Map<string, string>(Object.entries(id).map(([k, v]) => [normalize(k), v]));

/** Translate bundled content to Indonesian; anything else passes through. */
export function tx(value: string | null | undefined, locale: Locale): string;
export function tx(value: string[] | null | undefined, locale: Locale): string[];
export function tx(
  value: string | string[] | null | undefined,
  locale: Locale
): string | string[] {
  if (value == null) return "" as unknown as string;
  if (locale !== "id") return value as string | string[];
  if (Array.isArray(value)) return value.map((v) => id[v] ?? idNorm.get(normalize(v)) ?? v);
  return id[value] ?? idNorm.get(normalize(value)) ?? value;
}
