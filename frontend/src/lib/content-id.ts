import type { Locale } from "./locale";

/**
 * Indonesian translations for the bundled catalog content (countries,
 * journeys, lessons, scenarios, quizzes, achievements). Keys must match
 * the English source strings exactly; unknown strings fall back unchanged
 * so admin-authored content keeps rendering.
 */
const id: Record<string, string> = {
  // -- Countries -----------------------------------------------------------
  Indonesia: "Indonesia",
  Japan: "Jepang",
  "South Korea": "Korea Selatan",
  "United Kingdom": "Britania Raya",
  "An archipelago of over 17,000 islands, Indonesia is home to hundreds of ethnic groups. Communication here often emphasizes harmony, respect for elders, and indirectness in sensitive situations.":
    "Indonesia adalah negara kepulauan dengan lebih dari 17.000 pulau dan ratusan kelompok etnis. Komunikasi di sini sering menekankan keharmonisan, hormat kepada yang lebih tua, dan penyampaian yang tidak langsung dalam situasi sensitif.",
  "Japan blends deep tradition with modern precision. Communication is shaped by formality, hierarchy, and reading between the lines, what is left unsaid often matters as much as what is spoken.":
    "Jepang memadukan tradisi yang kental dengan ketepatan khas masa kini. Komunikasinya dibentuk oleh formalitas, hierarki, dan kemampuan membaca maksud tersirat; hal yang tidak diucapkan sering sama pentingnya dengan yang diucapkan.",
  "South Korean communication is shaped by age, status, and relationship. Honorifics and titles carry real meaning, and the line between formal and informal speech marks social distance.":
    "Komunikasi Korea Selatan dibentuk oleh usia, status, dan hubungan. Sebutan hormat dan gelar memiliki makna yang nyata, dan batas antara tuturan formal dan informal menandai jarak sosial.",
  "British communication favors politeness, understatement, and humor. Directness is often softened, and what sounds like a small remark may carry strong feeling.":
    "Komunikasi masyarakat Inggris mengutamakan kesopanan, sikap merendah, dan humor. Hal yang langsung sering disampaikan dengan lembut, dan komentar kecil bisa menyimpan perasaan yang kuat.",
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
  Understatement: "Merendah",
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
    "Pelajari bagaimana kesopanan, sikap merendah, dan humor membentuk percakapan sehari-hari di Inggris.",

  // -- Lessons (Japan) -----------------------------------------------------
  "Greetings & Self-Introduction": "Sapaan & Perkenalan Diri",
  "In Japan, the way you greet someone sets the tone for the entire relationship. Choose the right greeting based on time of day and formality.":
    "Di Jepang, cara Anda menyapa menentukan nada seluruh hubungan. Pilih sapaan yang tepat berdasarkan waktu dan tingkat formalitas.",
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
    "Dalam banyak situasi, hubungan antar penutur (usia, status, kedekatan) menentukan bentuk kata yang digunakan. Jika ragu, pilihan yang lebih formal biasanya lebih aman. Ini bukan tentang bersikap dingin, melainkan menunjukkan hormat sampai kedekatan terjalin.",
  "Yoroshiku onegaishimasu has no equivalent": "Yoroshiku onegaishimasu tidak ada padanannya",
  'This phrase acknowledges that a relationship is beginning and asks for goodwill. Depending on context, it can mean "please take care of me," "let us work well together," or simply "pleased to meet you." It is one of the most culturally loaded phrases in Japanese.':
    'Ungkapan ini mengakui bahwa sebuah hubungan dimulai dan memohon niat baik. Tergantung konteks, bisa berarti "mohon jaga saya," "mari bekerja sama dengan baik," atau sekadar "senang bertemu denganmu." Ini salah satu ungkapan Jepang yang paling sarat budaya.',

  // -- Lessons (Indonesia) --------------------------------------------------
  "Greetings & Introductions": "Sapaan & Perkenalan",
  "Greetings in Indonesia are warm and often informal, yet respect for elders and status remains central. A smile is the default, it can mean welcome, agreement, or even gentle disagreement.":
    "Sapaan di Indonesia hangat dan sering informal, namun hormat kepada yang lebih tua dan status tetap utama. Senyuman adalah hal yang wajar, bisa berarti sambutan, persetujuan, atau bahkan ketidaksetujuan yang lembut.",
  Hello: "Halo",
  "A general, friendly greeting borrowed from Indonesian. Casual but widely understood.":
    "Sapaan umum yang ramah dari bahasa Indonesia. Santai tetapi dipahami luas.",
  "Greeting a peer or someone your own age.": "Menyapa teman sebaya atau orang seusia Anda.",
  "Time-based greeting. Adjust by time of day: siang (midday), sore (late afternoon), malam (evening).":
    "Sapaan berdasarkan waktu. Sesuaikan dengan waktu: siang, sore, malam.",
  "How are you?": "Apa kabar?",
  'A common, polite way to ask after someone. The expected answer is "Baik" (good) even if things are not perfect.':
    'Cara umum dan sopan untuk menanyakan kabar seseorang. Jawaban yang diharapkan adalah "Baik" walau keadaan tidak sempurna.',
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
  "When greeting someone older, it is common to use \"Pak\" (Bapak, for men) or \"Bu\" (Ibu, for women) before their name. This small gesture signals respect for seniority, which is deeply valued across the archipelago.":
    "Saat menyapa orang yang lebih tua, umum menggunakan \"Pak\" (Bapak, untuk laki-laki) atau \"Bu\" (Ibu, untuk perempuan) sebelum nama. Gestur kecil ini menandakan hormat pada senioritas, yang sangat dihargai di seluruh nusantara.",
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
  "After someone thanks you.": "Setelah seseorang berterima kasih kepada Anda.",
  "Gotong royong: mutual help": "Gotong royong: tolong-menolong",
  "The idea of gotong royong, communal mutual assistance, shapes how people offer and accept help. Refusing help can sometimes read as cold; accepting it gracefully is part of building trust.":
    "Gagasan gotong royong, bantuan timbal balik komunal, membentuk cara orang menawarkan dan menerima bantuan. Menolak bantuan kadang terbaca dingin; menerimanya dengan lapang adalah bagian membangun kepercayaan.",

  // -- Lessons (Korea) ------------------------------------------------------
  "Greetings & Honorifics": "Sapaan & Sebutan Hormat",
  "Korean social hierarchy is reflected in language itself. The verbs and titles you use change based on the listener's age and status, this is the honorific system.":
    "Hierarki sosial Korea tercermin dalam bahasa itu sendiri. Kata kerja dan gelar yang Anda gunakan berubah berdasarkan usia dan status lawan bicara, inilah sistem hormat.",
  "Hello (polite)": "Halo (sopan)",
  "The standard polite greeting. Used with strangers, elders, and in most situations.":
    "Sapaan sopan yang standar. Digunakan dengan orang asing, yang lebih tua, dan di sebagian besar situasi.",
  "Greeting a teacher or someone older.": "Menyapa guru atau orang yang lebih tua.",
  "Hi (casual)": "Hai (santai)",
  "Only for close friends of similar age. Using it with an elder is rude.":
    "Hanya untuk teman dekat yang seusia. Menggunakannya kepada yang lebih tua itu kasar.",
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
  "In Korea, asking someone's age early in a relationship is not impolite, it is how people figure out which speech level and titles to use. Hierarchy by age is woven into everyday speech.":
    "Di Korea, menanyakan usia seseorang di awal hubungan bukanlah hal yang tidak sopan, begitulah cara orang menentukan tingkat tuturan dan gelar yang digunakan. Hierarki usia terjalin dalam tuturan sehari-hari.",
  "Sunbae and hoobae": "Sunbae dan hoobae",
  "A sunbae (senior) is someone who started before you, at school, work, or a club. A hoobae (junior) came after. The sunbae-hoobae relationship carries expectations of guidance and respect that last for years.":
    "Sunbae (senior) adalah seseorang yang mulai lebih dulu dari Anda, di sekolah, tempat kerja, atau klub. Hoobae (junior) datang setelahnya. Hubungan sunbae-hoobae membawa harapan bimbingan dan hormat yang bertahan bertahun-tahun.",

  // -- Lessons (UK) ---------------------------------------------------------
  "Polite Small Talk": "Obrolan Ringan yang Sopan",
  'British conversation leans heavily on understatement, indirectness, and the weather. "Not bad" can mean "excellent"; "a bit of a problem" can mean "a serious problem".':
    'Percakapan Inggris sangat bertumpu pada merendah, ketidaklangsungan, dan cuaca. "Not bad" bisa berarti "sangat bagus"; "a bit of a problem" bisa berarti "masalah serius".',
  "A formal first-meeting greeting (not a real question)": "Sapaan formal pertemuan pertama (bukan pertanyaan sebenarnya)",
  "Traditionally replied to with the same phrase, not with an actual report on how you are.":
    "Biasanya dibalas dengan ungkapan yang sama, bukan dengan kabar keadaan Anda yang sebenarnya.",
  "Being introduced at a formal event.": "Diperkenalkan dalam acara formal.",
  "Hello / How are you? (casual)": "Halo / Apa kabar? (santai)",
  'A very common informal greeting. It is not a question about your health, just say "Yeah, you?"':
    'Sapaan informal yang sangat umum. Ini bukan pertanyaan tentang kesehatan Anda, cukup jawab "Yeah, you?"',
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
  "Understatement is a virtue": "Merendah adalah kebajikan",
  'Saying something is "quite good" may be high praise; "not terrible" can be a compliment. Bragging or overstatement can read as boastful. Reading the gap between words and meaning is a key skill.':
    'Mengatakan sesuatu "quite good" bisa jadi pujian tinggi; "not terrible" bisa jadi pujian. Membual atau melebih-lebihkan bisa terbaca sombong. Membaca celah antara kata dan makna adalah keterampilan kunci.',
  "Humor as connection": "Humor sebagai penghubung",
  "Self-deprecation, irony, and dry humor are common ways to build rapport. Being the butt of your own joke is often a sign of friendliness, not low self-esteem.":
    "Merendahkan diri sendiri, ironi, dan humor datar adalah cara umum membangun kedekatan. Menjadikan diri sendiri bahan lelucon sering menjadi tanda keramahan, bukan rendah diri.",

  // -- Scenario (demo) --------------------------------------------------------
  "First Day at School": "Hari Pertama di Sekolah",
  "You are a new exchange student at a Japanese high school. A classmate approaches you during break. How will you respond?":
    "Anda adalah siswa pertukaran baru di SMA Jepang. Seorang teman sekelas menghampiri Anda saat istirahat. Bagaimana Anda merespons?",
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
    "Mengabaikan seseorang yang menghampiri Anda langsung bisa terkesan meremehkan. Bahkan pengakuan singkat menunjukkan hormat dan membantu menghindari kesalahpahaman.",
  'Say "Yoroshiku onegaishimasu" and ask about the class.':
    'Berkata "Yoroshiku onegaishimasu" dan bertanya tentang kelas.',
  "Using \"yoroshiku onegaishimasu\" here shows cultural awareness. It signals you understand the relationship is beginning and you ask for goodwill, a phrase with no real English equivalent.":
    "Menggunakan \"yoroshiku onegaishimasu\" di sini menunjukkan kesadaran budaya. Ini menandakan Anda memahami hubungan baru dimulai dan Anda memohon niat baik, ungkapan yang tidak ada padanannya dalam bahasa Inggris.",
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
    "Saat Anda ragu tentang tingkat formalitas yang tepat, apa pilihan yang umumnya lebih aman?",
  "Use the more formal option until closeness is established":
    "Gunakan pilihan yang lebih formal sampai kedekatan terjalin",
  "Choosing the more formal register shows respect and can be softened later.":
    "Memilih ragam yang lebih formal menunjukkan hormat dan bisa dilembutkan kemudian.",
  "Use the most casual option to seem friendly": "Gunakan pilihan paling santai agar terlihat ramah",
  "Being overly casual too early can come across as presumptuous.":
    "Terlalu santai di awal bisa terkesan lancang.",
  "Avoid speaking until the other person does": "Hindari berbicara sampai lawan bicara berbicara",
  "Silence may be read as disinterest rather than politeness.":
    "Diam bisa dibaca sebagai tidak tertarik, bukan sopan.",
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
  "Using only a first name with an elder can be impolite.": "Menggunakan hanya nama depan kepada yang lebih tua bisa tidak sopan.",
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

  // -- Achievements -------------------------------------------------------------
  "First Steps": "Langkah Pertama",
  "Complete your first lesson.": "Selesaikan pelajaran pertamamu.",
  "Getting Serious": "Mulai Serius",
  "Complete five lessons across any culture.": "Selesaikan lima pelajaran di budaya mana pun.",
  "Journey Complete": "Perjalanan Selesai",
  "Finish your first full journey.": "Selesaikan perjalanan penuh pertamamu.",
  "In Their Shoes": "Di Sepatu Mereka",
  "Complete a branching scenario.": "Selesaikan skenario bercabang.",
  "Checked In": "Hadir",
  "Pass your first quiz.": "Lulus kuis pertamamu.",
  Explorer: "Penjelajah",
  "Reach level 5.": "Capai level 5.",
  "Dedicated Learner": "Pembelajar Berdedikasi",
  "Earn 1,000 XP in total.": "Kumpulkan total 1.000 XP.",
};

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
 * comma, curly vs straight quotes) so lookups still match old DB rows.
 */
function normalize(s: string): string {
  return s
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
