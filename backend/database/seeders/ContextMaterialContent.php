<?php

namespace Database\Seeders;

/**
 * Context materials for the flagship journeys: school life, home life,
 * community life, climate and weather, and what makes the country distinct.
 *
 * English is the source language for seeded catalog content; the Indonesian
 * copy lives in `frontend/src/lib/content-id.ts` keyed by these exact strings.
 * Edit both files together.
 *
 * These materials are optional (`required` = false) on purpose: they enrich the
 * journey without changing the practice gate that existing learners already
 * passed. Copy avoids absolute claims: "commonly", "in many situations",
 * "can vary by region".
 */
final class ContextMaterialContent
{
    public const JAPAN = 'meeting-new-people-japan';

    public const INDONESIA = 'meeting-new-people-indonesia';

    public const SOUTH_KOREA = 'school-social-life-south-korea';

    public const UNITED_KINGDOM = 'everyday-communication-united-kingdom';

    /**
     * @return array<int, array{
     *     journey: string,
     *     order: int,
     *     slug: string,
     *     title: string,
     *     summary: string,
     *     minutes: int,
     *     topic: string,
     *     required: bool,
     *     sections: array<int, array{0: string, 1: string, 2: string}>
     * }>
     */
    public static function all(): array
    {
        return [
            // ---------------------------------------------------------- Japan
            [
                'journey' => self::JAPAN,
                'order' => 5,
                'slug' => 'kehidupan-sekolah-di-jepang',
                'title' => 'School Life in Japan',
                'summary' => 'What a Japanese school day looks like, and the small routines that keep it running.',
                'minutes' => 5,
                'topic' => 'school',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'School life in Japan is often remembered for its routines: changing shoes at the entrance, cleaning the classroom together, and a daily rhythm that mixes study with group activities. Exact practices vary by school, age group, and region, but many of these routines are common.'],
                    ['text', 'A typical school day', 'Classes usually start in the morning and follow a fixed timetable, with short breaks between lessons. Many schools provide a set lunch (kyushoku) eaten in the classroom, and students often take turns serving it. Clubs (bukatsudo) commonly meet after class and can take up a large part of school life.'],
                    ['culture_note', 'Roles and respect', 'Students often stand when the teacher enters and bow before and after class. Uniforms are common, though the rules differ by school. Teachers are usually addressed as sensei, and older students (senpai) are treated with a degree of deference.'],
                    ['tip', 'Taking part', 'Following the group’s pace matters. Arrive on time, keep your desk tidy, and join cleaning or serving duties without being asked. Asking a classmate to show you a routine is usually welcome.'],
                    ['key_takeaway', 'Key takeaway', 'School life values participation as much as performance. Learn the routines, respect the roles, and offer to help.'],
                ],
            ],
            [
                'journey' => self::JAPAN,
                'order' => 6,
                'slug' => 'kehidupan-rumah-di-jepang',
                'title' => 'At Home in Japan',
                'summary' => 'The quiet etiquette of a Japanese home: shoes, shared space, and small daily habits.',
                'minutes' => 5,
                'topic' => 'home',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'A Japanese home can look compact from the outside, but its rules are precise. Many of them are about separating inside from outside and keeping shared spaces ready for the next person.'],
                    ['text', 'Entering a home', 'Shoes are commonly removed at the entrance (genkan) and replaced with indoor slippers. The bathroom usually has its own slippers. Guests often bring a small gift (omiyage) when visiting, and it is common to offer it with both hands.'],
                    ['culture_note', 'Shared space', 'Floors are used for sitting and sleeping, so keeping them clean matters. Futons are aired and folded away in the morning in many homes. Bathing is often an evening ritual: wash first, then soak in the tub, which is shared.'],
                    ['tip', 'Being a good guest', 'Wait to be shown where to sit, keep your voice moderate, and do not start eating until invited. A short “ojama shimasu” on entering and “gochisosama deshita” after a meal are commonly appreciated.'],
                    ['key_takeaway', 'Key takeaway', 'At home, small separations such as shoes, slippers, and shared surfaces keep daily life smooth. Watch what your host does and follow it.'],
                ],
            ],
            [
                'journey' => self::JAPAN,
                'order' => 7,
                'slug' => 'masyarakat-di-jepang',
                'title' => 'Everyday Life in the Community',
                'summary' => 'Neighbourhood routines, public manners, and the quiet rules that keep shared spaces working.',
                'minutes' => 5,
                'topic' => 'community',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Community life in Japan often runs on small, shared expectations: keeping noise low, sorting rubbish carefully, and looking after common areas. These are not usually enforced through conversation. People simply notice and adjust.'],
                    ['text', 'Public space', 'On trains, phone calls are commonly avoided and conversations are kept quiet. Queues form where marked, and priority seats are left free. At neighbourhood level, local associations (chonaikai) organise clean-ups, festivals, and disaster drills.'],
                    ['culture_note', 'Waste and shared areas', 'Rubbish is usually sorted into categories such as burnable, non-burnable, and recyclable, then put out on set days. Bicycles are parked in designated spots. These details vary by municipality, so check the local rules rather than assuming.'],
                    ['tip', 'Joining in', 'Greet neighbours briefly, follow the local sorting rules, and take your rubbish home when a bin is not provided. Helping at a local event is often the quickest way to be welcomed.'],
                    ['key_takeaway', 'Key takeaway', 'Community life works through small, consistent habits. Notice what people around you do, and match it.'],
                ],
            ],
            [
                'journey' => self::JAPAN,
                'order' => 8,
                'slug' => 'iklim-dan-cuaca-jepang',
                'title' => 'Weather and Seasons in Japan',
                'summary' => 'Four distinct seasons, a rainy spell, and what each one asks of daily life.',
                'minutes' => 4,
                'topic' => 'climate',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Japan has four clearly marked seasons, shaped by latitude and by the mountains that run through the islands. The same month can feel very different in Hokkaido, Tokyo, and Okinawa.'],
                    ['text', 'Season by season', 'Spring is mild but changeable, with cherry blossoms moving north from late March. Summer is hot and humid in most of the country, with a rainy season (tsuyu) in June and early July. Autumn is often mild and dry. Winter brings snow to the north and the Sea of Japan coast, while Pacific-side cities are usually drier.'],
                    ['culture_note', 'Weather in daily life', 'Forecasts are followed closely, and many people carry a folding umbrella during the rainy season. Summer heat is taken seriously: hydration and shade matter. In winter, indoor heating can make rooms dry, and humidifiers are common.'],
                    ['tip', 'What to pack', 'Layers work in spring and autumn, breathable clothing in summer, and a warm coat with shoes that grip in winter if you travel north. An umbrella is useful in almost every season.'],
                    ['key_takeaway', 'Key takeaway', 'Japan’s weather is seasonal and regional. Check the forecast for the place you are in, not just for the country as a whole.'],
                ],
            ],
            [
                'journey' => self::JAPAN,
                'order' => 9,
                'slug' => 'hal-unik-jepang',
                'title' => 'What Makes Japan Distinct',
                'summary' => 'A few everyday details that often surprise first-time visitors, and why they exist.',
                'minutes' => 4,
                'topic' => 'unique',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Some of Japan’s most distinctive features are ordinary things done carefully: convenience stores that work like small service hubs, trains that run to the minute, and a habit of packaging even small purchases neatly.'],
                    ['text', 'Everyday surprises', 'Vending machines are everywhere and sell both hot and cold drinks. Convenience stores (konbini) offer bill payment, parcel delivery, and printing alongside food. Many shops wrap purchases carefully, and cash is still widely accepted even in large cities.'],
                    ['culture_note', 'Why these details', 'These habits often come from dense cities, high service expectations, and a preference for reliability. They are not a judgement about other places. They are one way this society has organised shared life.'],
                    ['tip', 'Reading the signs', 'Small details are often explained by signs: where to stand, where to put a tray, which bin to use. Taking an extra second to look is usually appreciated.'],
                    ['key_takeaway', 'Key takeaway', 'Japan’s distinctiveness often lives in small, practical details. Notice them, use them, and avoid treating them as exotic.'],
                ],
            ],

            // ------------------------------------------------------ Indonesia
            [
                'journey' => self::INDONESIA,
                'order' => 3,
                'slug' => 'kehidupan-sekolah-di-indonesia',
                'title' => 'School Life in Indonesia',
                'summary' => 'A school day in Indonesia, from the morning start to the after-school routine.',
                'minutes' => 5,
                'topic' => 'school',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Indonesian schools vary widely between cities and rural areas, and between public and private schools. Some routines are shared: an early start, uniforms, and a strong sense of class community.'],
                    ['text', 'A typical school day', 'Classes usually begin in the morning, often with a short assembly or prayer. Lessons follow a timetable with a break around the middle of the day. Many students buy food from the school canteen or nearby stalls (warung). Extracurricular activities (ekstrakurikuler) such as scouts, sports, or music often meet after class.'],
                    ['culture_note', 'Uniforms and respect', 'Uniforms are common, and many schools expect a neat appearance. Students commonly stand to greet the teacher, and teachers are addressed as Pak or Bu. Older students may be called Kakak.'],
                    ['tip', 'Taking part', 'Arrive on time, greet the teacher when entering, and ask before borrowing. Group work is common, so offering to help is a good way to join in.'],
                    ['key_takeaway', 'Key takeaway', 'Indonesian school life balances structure with warmth. Learn the daily routine, greet people properly, and pitch in with the group.'],
                ],
            ],
            [
                'journey' => self::INDONESIA,
                'order' => 4,
                'slug' => 'kehidupan-rumah-di-indonesia',
                'title' => 'At Home in Indonesia',
                'summary' => 'The everyday rhythms of an Indonesian home: shoes, meals, and the people who share it.',
                'minutes' => 5,
                'topic' => 'home',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'An Indonesian home is often a social place, with relatives and neighbours dropping by. Daily life tends to be flexible, but a few habits are common across many households.'],
                    ['text', 'Coming in and eating', 'Shoes are commonly left at the door, especially in homes with a tiled floor. Meals are often shared, and a host may encourage you to eat more. It is common to wait to be invited to start, and to use the right hand when eating or passing food.'],
                    ['culture_note', 'Family and guests', 'Older relatives are treated with particular respect. A guest may be offered the best seat or the first drink. Refusing food outright can feel abrupt. Taking a little is often a polite middle ground.'],
                    ['tip', 'Being a good guest', 'Greet the oldest person first, accept something small when offered, and ask before entering a closed room. Saying that the food is good is always welcome.'],
                    ['key_takeaway', 'Key takeaway', 'At home, warmth is shown through sharing. Greet with respect, accept hospitality gracefully, and use your right hand.'],
                ],
            ],
            [
                'journey' => self::INDONESIA,
                'order' => 5,
                'slug' => 'masyarakat-di-indonesia',
                'title' => 'Everyday Life in the Community',
                'summary' => 'Neighbourhood life in Indonesia, from gotong royong to the rhythm of the local warung.',
                'minutes' => 5,
                'topic' => 'community',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Community life in Indonesia is often close and informal. Neighbours know one another, shared spaces are used constantly, and helping out is part of the routine.'],
                    ['text', 'Neighbourhood rhythms', 'Many neighbourhoods have a local leader (RT or RW) who coordinates events and information. Gotong royong, working together on shared tasks such as cleaning or building, is a common idea. Small shops and food stalls (warung) often act as meeting points.'],
                    ['culture_note', 'Tone and harmony', 'Direct confrontation is often avoided in favour of keeping the mood calm. A smile or a light joke can ease tension. Discussions may be indirect, and decisions can take time because the comfort of the group matters.'],
                    ['tip', 'Joining in', 'Greet people when you pass, accept an invitation to sit for a moment, and offer to help at a neighbourhood event. Small gestures build familiarity quickly.'],
                    ['key_takeaway', 'Key takeaway', 'Community life runs on relationships. Be present, be friendly, and help when you can.'],
                ],
            ],
            [
                'journey' => self::INDONESIA,
                'order' => 6,
                'slug' => 'iklim-dan-cuaca-indonesia',
                'title' => 'Weather and Seasons in Indonesia',
                'summary' => 'A tropical climate with two main seasons, and how daily life adapts to heat and rain.',
                'minutes' => 4,
                'topic' => 'climate',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Indonesia sits on the equator, so temperatures stay warm year-round. Instead of four seasons, the year is usually described as a wet season and a dry season, with regional differences.'],
                    ['text', 'Rain and heat', 'The wet season commonly runs from around November to March, bringing heavy afternoon downpours, especially in the west. The dry season runs roughly from April to October. Humidity is high in most lowland areas, and mountain regions are noticeably cooler.'],
                    ['culture_note', 'Living with the weather', 'Many people carry an umbrella or raincoat, and plans often allow for a sudden downpour. Buildings are designed for airflow and shade. In the dry season, water use and outdoor burning can be sensitive topics in some regions.'],
                    ['tip', 'What to pack', 'Light, breathable clothing, sandals or quick-drying shoes, and a compact umbrella. A light jacket helps in air-conditioned rooms and in the highlands.'],
                    ['key_takeaway', 'Key takeaway', 'Expect warmth and sudden rain. Dress for humidity, keep an umbrella nearby, and check local conditions when travelling.'],
                ],
            ],
            [
                'journey' => self::INDONESIA,
                'order' => 7,
                'slug' => 'hal-unik-indonesia',
                'title' => 'What Makes Indonesia Distinct',
                'summary' => 'An archipelago of thousands of islands, where everyday life carries many local flavours.',
                'minutes' => 4,
                'topic' => 'unique',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Indonesia is the world’s largest archipelago, with more than 17,000 islands and hundreds of local languages. National life shares a common language, Bahasa Indonesia, while local traditions remain strong.'],
                    ['text', 'Everyday variety', 'Food, architecture, and greetings change noticeably between regions. Motorbikes are a common way to get around, and roadside food stalls are central to daily eating. The country also sits on the Pacific Ring of Fire, so earthquakes and volcanic activity are part of life in many areas.'],
                    ['culture_note', 'Unity in diversity', 'The national motto, Bhinneka Tunggal Ika, means unity in diversity. Many Indonesians are used to switching between a local language and Indonesian, and religious and cultural calendars vary by region.'],
                    ['tip', 'Reading the context', 'Ask which island or city someone is from. “Indonesia” covers very different places. Local customs, food, and even greetings can change from one province to the next.'],
                    ['key_takeaway', 'Key takeaway', 'Indonesia is plural by nature. Avoid treating one region’s habits as the whole country, and stay curious about local differences.'],
                ],
            ],

            // ---------------------------------------------------- South Korea
            [
                'journey' => self::SOUTH_KOREA,
                'order' => 2,
                'slug' => 'kehidupan-sekolah-di-korea-selatan',
                'title' => 'School Life in South Korea',
                'summary' => 'A Korean school day, from homeroom and lunch to the routines that shape year-group ties.',
                'minutes' => 5,
                'topic' => 'school',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'School life in South Korea is often structured around a long day, clear routines, and strong year-group ties. Practices vary by school and region, but many students share a similar rhythm.'],
                    ['text', 'A typical school day', 'Classes usually begin in the morning with a homeroom period, followed by a timetable of subjects and a lunch break. Many schools have uniforms and fixed classrooms, while some subjects move to special rooms. After school, clubs, tutoring, or private academies (hagwon) are common, especially in cities.'],
                    ['culture_note', 'Roles and respect', 'Age and school year shape how students address one another. Older students are often called seonbae and younger ones hubae. Students commonly bow slightly when greeting a teacher or senior, and polite language is expected in formal settings.'],
                    ['tip', 'Taking part', 'Follow the class timetable, greet teachers and seniors politely, and ask a classmate before borrowing supplies. Lunch and cleaning duties are often shared, so offering to help is a good way to join in.'],
                    ['key_takeaway', 'Key takeaway', 'School life values both achievement and group harmony. Learn the daily routine, use polite language, and respect year-group roles.'],
                ],
            ],
            [
                'journey' => self::SOUTH_KOREA,
                'order' => 3,
                'slug' => 'kehidupan-rumah-di-korea-selatan',
                'title' => 'At Home in South Korea',
                'summary' => 'Shoes, shared meals, and the quiet routines that shape a Korean home.',
                'minutes' => 5,
                'topic' => 'home',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'A South Korean home is often a place for family meals and quiet routines. Housing varies widely, from apartments to detached houses, but some everyday habits are common.'],
                    ['text', 'Entering and sharing space', 'Shoes are commonly removed at the entrance and replaced with indoor slippers. Many homes have underfloor heating (ondol), so people often sit and sleep on the floor. Shared rooms are kept tidy, and family members may move between them freely.'],
                    ['culture_note', 'Meals and family', 'Meals are often served communally, with several dishes placed in the centre. Younger people commonly wait for elders to start, and it is polite to use both hands when giving or receiving something. Saying you enjoyed the meal is appreciated.'],
                    ['tip', 'Being a good guest', 'Take off your shoes without being asked, greet the oldest person first, and wait to be shown where to sit. Offering to help with dishes is a friendly gesture, though the host may decline.'],
                    ['key_takeaway', 'Key takeaway', 'At home, respect is shown through small routines. Remove your shoes, greet elders first, and accept hospitality with both hands.'],
                ],
            ],
            [
                'journey' => self::SOUTH_KOREA,
                'order' => 4,
                'slug' => 'masyarakat-di-korea-selatan',
                'title' => 'Everyday Life in the Community',
                'summary' => 'Public manners, fast transport, and the shared habits of Korean neighbourhoods.',
                'minutes' => 5,
                'topic' => 'community',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Community life in South Korea is shaped by dense cities, public transport, and a fast daily pace. Neighbours may not know one another well, but shared manners keep public spaces comfortable.'],
                    ['text', 'Getting around', 'Subways and buses are heavily used, and many people use a transit card. On public transport, seats for older passengers and people with disabilities are usually left free. Delivery services are fast and common, with packages often left at a lobby or door.'],
                    ['culture_note', 'Public manners', 'People commonly keep phone calls short and voices low on trains. Queues form at bus stops and counters. Recycling rules vary by district, so checking local signs matters. Convenience stores often serve as small meeting points.'],
                    ['tip', 'Joining in', 'Greet staff and neighbours briefly, follow queue and transit rules, and sort rubbish as local signs instruct. Joining a local class or club is a common way to meet people.'],
                    ['key_takeaway', 'Key takeaway', 'Community life runs on shared public manners. Be considerate on transport, follow local rules, and stay open to small exchanges.'],
                ],
            ],
            [
                'journey' => self::SOUTH_KOREA,
                'order' => 5,
                'slug' => 'iklim-dan-cuaca-korea-selatan',
                'title' => 'Weather and Seasons in South Korea',
                'summary' => 'Four seasons, a summer rainy spell, and how daily life adapts to heat and cold.',
                'minutes' => 4,
                'topic' => 'climate',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'South Korea has four distinct seasons, with hot, humid summers and cold, dry winters. Conditions vary between coastal cities, inland areas, and the mountains.'],
                    ['text', 'Season by season', 'Spring is mild and often windy, with flowers blooming from late March. Summer brings heat, humidity, and a rainy season (jangma) in late June and July. Autumn is usually clear and cool. Winter is cold and dry, with snow more common in inland and mountainous areas.'],
                    ['culture_note', 'Weather in daily life', 'Many people check forecasts daily and carry a folding umbrella in summer. Air conditioning is common in summer, while floor heating and warm layers matter in winter. Fine dust can affect air quality on some spring days, and masks are sometimes worn.'],
                    ['tip', 'What to pack', 'Light layers for spring and autumn, breathable clothing for summer, and a warm coat for winter. An umbrella is useful in the rainy season, and comfortable shoes help on hilly streets.'],
                    ['key_takeaway', 'Key takeaway', 'Korea’s weather is seasonal and regional. Check the forecast, dress in layers, and prepare for both heat and cold.'],
                ],
            ],
            [
                'journey' => self::SOUTH_KOREA,
                'order' => 6,
                'slug' => 'hal-unik-korea-selatan',
                'title' => 'What Makes South Korea Distinct',
                'summary' => 'Fast internet, late-night cafes, and a language that changes with age and relationship.',
                'minutes' => 4,
                'topic' => 'unique',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Some everyday features of South Korea stand out: fast internet, late-opening cafes, convenient delivery, and a language that changes with age and relationship.'],
                    ['text', 'Everyday surprises', 'Convenience stores are everywhere and often include seating. Food delivery is common and can arrive quickly. Many cafes stay open late, and studying or working in cafes is normal. Online services are deeply integrated into daily life.'],
                    ['culture_note', 'Why these details', 'Dense cities, competition, and a strong service culture help explain these habits. They are not universal, and rural life can feel very different from Seoul or Busan.'],
                    ['tip', 'Reading the context', 'Notice how people address one another and which register they use. Ask before taking photos of people or private spaces, and follow local signs in shared areas.'],
                    ['key_takeaway', 'Key takeaway', 'South Korea’s distinctiveness is practical and fast-moving. Notice the routines, respect age and relationship, and avoid treating one city as the whole country.'],
                ],
            ],

            // ------------------------------------------------ United Kingdom
            [
                'journey' => self::UNITED_KINGDOM,
                'order' => 2,
                'slug' => 'kehidupan-sekolah-di-britania-raya',
                'title' => 'School Life in the UK',
                'summary' => 'What a UK school day looks like, and the courtesies that keep it moving.',
                'minutes' => 5,
                'topic' => 'school',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'School life in the UK varies across England, Scotland, Wales, and Northern Ireland. Most students attend school from around age five to sixteen or eighteen, but routines and uniforms differ by school.'],
                    ['text', 'A typical school day', 'The day usually starts in the morning and ends in the afternoon, with a timetable of subjects and a lunch break. Many schools have a tutor or form group that meets regularly. Uniforms are common in many schools, though not all. After-school clubs and sports are often available.'],
                    ['culture_note', 'Roles and respect', 'Students usually address teachers as Mr, Mrs, Miss, or Ms, sometimes with a surname. In some schools, first names are used. Politeness words such as please, thank you, and sorry are part of daily classroom interaction.'],
                    ['tip', 'Taking part', 'Arrive on time, follow the school’s uniform and phone rules, and ask before leaving the room. Joining a club or team is a good way to meet people. If you are unsure what to do, ask a tutor or classmate.'],
                    ['key_takeaway', 'Key takeaway', 'School life values independence and courtesy. Learn the school’s routines, use polite language, and take part in what is offered.'],
                ],
            ],
            [
                'journey' => self::UNITED_KINGDOM,
                'order' => 3,
                'slug' => 'kehidupan-rumah-di-britania-raya',
                'title' => 'At Home in the UK',
                'summary' => 'Tea, shared space, and the small courtesies of a British home.',
                'minutes' => 5,
                'topic' => 'home',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'A UK home can be a house, flat, or shared accommodation. Daily life varies by region and family, but a few habits are common.'],
                    ['text', 'Entering and sharing space', 'Many people keep shoes on indoors, though households differ, so follow your host. Homes often have a kitchen, living room, and garden or outdoor space. Central heating is common, and many people keep rooms cooler than visitors expect.'],
                    ['culture_note', 'Meals and hospitality', 'Tea and coffee are common offers, and accepting a drink is a simple way to be sociable. Meals may be informal, with people serving themselves. Saying please and thank you matters, and offering to help with dishes is polite.'],
                    ['tip', 'Being a good guest', 'Ask whether to remove your shoes, wait to be shown where to sit, and accept a drink if you are comfortable. Keep conversation light at first, and thank your host when you leave.'],
                    ['key_takeaway', 'Key takeaway', 'At home, small courtesies matter. Follow your host’s habits, accept hospitality graciously, and use please and thank you.'],
                ],
            ],
            [
                'journey' => self::UNITED_KINGDOM,
                'order' => 4,
                'slug' => 'masyarakat-di-britania-raya',
                'title' => 'Everyday Life in the Community',
                'summary' => 'Queues, local habits, and the quiet rules of shared British spaces.',
                'minutes' => 5,
                'topic' => 'community',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Community life in the UK is varied. Cities are busy and diverse, while smaller towns and villages may have closer neighbourly networks. Shared manners often keep public spaces calm.'],
                    ['text', 'Public manners', 'Queuing is a strong norm at buses, shops, and counters. People commonly say please, thank you, and sorry in brief exchanges. On public transport, conversations are usually quiet, and priority seats are left for those who need them.'],
                    ['culture_note', 'Local life', 'Pubs, cafes, libraries, and community centres often act as meeting places. Local councils run services such as rubbish collection, and recycling rules differ by area. Volunteering and local clubs are common ways to meet people.'],
                    ['tip', 'Joining in', 'Greet shop staff, wait your turn in a queue, and follow local signs. A brief comment about the weather is a normal way to start a conversation. Joining a local group can help you settle in.'],
                    ['key_takeaway', 'Key takeaway', 'Community life runs on small courtesies and local habits. Queue, say please and thank you, and take part at your own pace.'],
                ],
            ],
            [
                'journey' => self::UNITED_KINGDOM,
                'order' => 5,
                'slug' => 'iklim-dan-cuaca-britania-raya',
                'title' => 'Weather and Seasons in the UK',
                'summary' => 'Changeable weather, four seasons, and how to dress for a day outdoors.',
                'minutes' => 4,
                'topic' => 'climate',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'The UK has four seasons, but the weather can change quickly. Rain is common, and conditions differ between the south, the north, coasts, and hills.'],
                    ['text', 'Season by season', 'Spring is mild and changeable, with longer days. Summer can be warm, though heatwaves are usually short. Autumn is often cool and windy. Winter is cold and wet, with snow more common in northern and upland areas.'],
                    ['culture_note', 'Weather in daily life', 'Many people check a forecast before going out and carry an umbrella or waterproof jacket. Layers are useful because temperatures can shift during the day. Indoor heating is common in winter.'],
                    ['tip', 'What to pack', 'A waterproof layer, comfortable shoes, and clothes you can layer. A compact umbrella is useful year-round. In winter, add a warm coat, hat, and gloves.'],
                    ['key_takeaway', 'Key takeaway', 'UK weather is changeable rather than extreme. Check the forecast, dress in layers, and keep a waterproof layer nearby.'],
                ],
            ],
            [
                'journey' => self::UNITED_KINGDOM,
                'order' => 6,
                'slug' => 'hal-unik-britania-raya',
                'title' => 'What Makes the UK Distinct',
                'summary' => 'Queuing, understatement, regional accents, and the everyday details visitors notice.',
                'minutes' => 4,
                'topic' => 'unique',
                'required' => false,
                'sections' => [
                    ['text', 'Introduction', 'Some everyday features of the UK often surprise visitors: the importance of queuing, understated humour, regional accents, and a strong tea culture.'],
                    ['text', 'Everyday surprises', 'People often use indirect language. "Not bad" can mean good, and "a bit of a problem" can mean a serious one. Tea is a common social offer, and pubs often serve as community spaces. Regional identities and accents are strong.'],
                    ['culture_note', 'Why these details', 'These habits come from a long history of local institutions, dense urban life, and a preference for politeness. They are not uniform: London, rural Wales, and the Scottish Highlands can feel very different.'],
                    ['tip', 'Reading the context', 'Listen for tone and understatement, queue without crowding, and ask before assuming. A light, self-deprecating joke is often welcome, but avoid sensitive topics with people you have just met.'],
                    ['key_takeaway', 'Key takeaway', 'The UK’s distinctiveness is local and understated. Notice the courtesies, listen for tone, and avoid treating one region as the whole country.'],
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
