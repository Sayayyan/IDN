<?php

namespace Database\Seeders;

use App\Models\Journey;
use App\Models\Lesson;
use App\Models\Quiz;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\ScenarioSituation;
use Illuminate\Database\Seeder;

/**
 * Completes the playable catalog for every published country journey.
 *
 * Existing Japan and Indonesia content is left untouched. This seeder only
 * adds missing Culture Missions and Final Challenges, and hides journeys that
 * have no learning content so the public catalog never shows an empty shell.
 * Every write is guarded by a title/slug lookup, so re-running it is safe.
 */
class CompleteJourneyContentSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedIndonesiaScenario();
        $this->seedSouthKoreaScenario();
        $this->seedUnitedKingdomScenario();
        $this->seedSouthKoreaQuiz();
        $this->seedUnitedKingdomQuiz();

        Lesson::whereIn('slug', ['greetings-honorifics', 'polite-small-talk'])
            ->whereNull('topic')
            ->update(['topic' => 'basics']);

        $this->hideEmptyJourneys();
    }

    private function seedIndonesiaScenario(): void
    {
        $this->scenario('meeting-new-people-indonesia', [
            'title' => "A Visit to a Friend's Home",
            'description' => "You are visiting an Indonesian classmate's home for the first time. Her family welcomes you at the door. How will you respond?",
            'situations' => [
                [
                    'story_text' => 'Dewi opens the door and smiles. Her mother is standing just in front of her.',
                    'character_name' => 'Dewi',
                    'choices' => [
                        [
                            'choice_text' => "Say \"Permisi\" and greet Dewi's mother first with a smile.",
                            'feedback_title' => 'Great approach',
                            'feedback_body' => "Greeting the oldest person first fits many Indonesian homes. \"Permisi\" also acknowledges that you are entering someone's space.",
                            'feedback_category' => 'great',
                            'communication_impact' => 10,
                            'respect_impact' => 10,
                            'adaptability_impact' => 8,
                            'cultural_knowledge_impact' => 8,
                        ],
                        [
                            'choice_text' => 'Say "Hi, Dewi!" and walk straight in.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'Friendly, but greeting the mother first shows respect. Walking in without being invited may feel abrupt.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 3,
                            'respect_impact' => -2,
                            'adaptability_impact' => 2,
                            'cultural_knowledge_impact' => 1,
                        ],
                        [
                            'choice_text' => "Wait outside and call Dewi's name.",
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'Waiting is polite, but a simple greeting at the door is usually expected. Calling out may feel informal.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 2,
                            'respect_impact' => 1,
                            'adaptability_impact' => 2,
                            'cultural_knowledge_impact' => 0,
                        ],
                    ],
                ],
                [
                    'story_text' => "Dewi's mother offers you a plate of snacks and a glass of tea.",
                    'character_name' => 'Ibu',
                    'choices' => [
                        [
                            'choice_text' => 'Take a little, say "Terima kasih", and wait for others before eating.',
                            'feedback_title' => 'Great approach',
                            'feedback_body' => 'Accepting a little is a graceful way to receive hospitality. Waiting for others also respects the shared meal.',
                            'feedback_category' => 'great',
                            'communication_impact' => 9,
                            'respect_impact' => 9,
                            'adaptability_impact' => 8,
                            'cultural_knowledge_impact' => 8,
                        ],
                        [
                            'choice_text' => 'Say "No, thank you" and explain that you are not hungry.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'Refusing outright can feel abrupt in many Indonesian homes. Accepting a little is often a polite middle ground.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 2,
                            'respect_impact' => 0,
                            'adaptability_impact' => 2,
                            'cultural_knowledge_impact' => 1,
                        ],
                    ],
                ],
                [
                    'story_text' => 'After a while, you prepare to leave. Dewi and her mother walk you to the door.',
                    'character_name' => 'Dewi',
                    'choices' => [
                        [
                            'choice_text' => 'Thank them both and say "Terima kasih atas keramahannya."',
                            'feedback_title' => 'Great closing',
                            'feedback_body' => 'A specific thank-you for their hospitality leaves a warm impression and acknowledges the effort they made.',
                            'feedback_category' => 'great',
                            'communication_impact' => 9,
                            'respect_impact' => 9,
                            'adaptability_impact' => 7,
                            'cultural_knowledge_impact' => 8,
                        ],
                        [
                            'choice_text' => 'Wave and leave quickly.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'A quick wave is friendly, but a short thank-you gives the visit a clearer and more respectful ending.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 3,
                            'respect_impact' => 1,
                            'adaptability_impact' => 2,
                            'cultural_knowledge_impact' => 0,
                        ],
                        [
                            'choice_text' => 'Ask if you can come again sometime.',
                            'feedback_title' => 'Good closing',
                            'feedback_body' => 'This is warm and shows interest, especially when paired with thanks. Let your host set the pace for a future visit.',
                            'feedback_category' => 'good',
                            'communication_impact' => 7,
                            'respect_impact' => 6,
                            'adaptability_impact' => 6,
                            'cultural_knowledge_impact' => 5,
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function seedSouthKoreaScenario(): void
    {
        $this->scenario('school-social-life-south-korea', [
            'title' => 'First Week at a Korean School',
            'description' => 'You have just transferred to a Korean high school. The corridors are busy and you are still learning the routines. How will you respond?',
            'situations' => [
                [
                    'story_text' => 'A student one year above you stops in the corridor and says hello.',
                    'character_name' => 'Minji',
                    'choices' => [
                        [
                            'choice_text' => 'Bow slightly and say "안녕하세요" (Annyeonghaseyo).',
                            'feedback_title' => 'Great approach',
                            'feedback_body' => 'A slight bow with the polite greeting fits a school setting and shows respect for an older student.',
                            'feedback_category' => 'great',
                            'communication_impact' => 10,
                            'respect_impact' => 10,
                            'adaptability_impact' => 8,
                            'cultural_knowledge_impact' => 8,
                        ],
                        [
                            'choice_text' => 'Say "안녕" (Annyeong) and keep walking.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'The casual greeting is fine with close friends, but it can feel too familiar with a senior you have just met.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 4,
                            'respect_impact' => 1,
                            'adaptability_impact' => 3,
                            'cultural_knowledge_impact' => 2,
                        ],
                        [
                            'choice_text' => 'Look down and pretend not to see her.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'Avoiding a direct greeting may seem dismissive. A brief acknowledgment is usually easier for both people.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => -2,
                            'respect_impact' => -4,
                            'adaptability_impact' => 0,
                            'cultural_knowledge_impact' => 0,
                        ],
                    ],
                ],
                [
                    'story_text' => 'In class, the teacher asks whether everyone understands the new grammar point.',
                    'character_name' => 'Teacher',
                    'choices' => [
                        [
                            'choice_text' => 'Raise your hand and say "다시 한 번 말씀해 주시겠어요?" (Das-i han beon malsseumhae jusigesseoyo?).',
                            'feedback_title' => 'Great approach',
                            'feedback_body' => 'Asking politely for a repeat is clear and respectful. It shows you are paying attention rather than pretending to understand.',
                            'feedback_category' => 'great',
                            'communication_impact' => 9,
                            'respect_impact' => 9,
                            'adaptability_impact' => 9,
                            'cultural_knowledge_impact' => 7,
                        ],
                        [
                            'choice_text' => 'Stay silent and hope someone else asks.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'Staying silent avoids attention, but it can leave you further behind. A short question is usually welcome.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 2,
                            'respect_impact' => 2,
                            'adaptability_impact' => 1,
                            'cultural_knowledge_impact' => 0,
                        ],
                        [
                            'choice_text' => 'Say "No" and shrug.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'The answer is honest, but the tone is abrupt. Adding a polite request for help makes the same point more smoothly.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 1,
                            'respect_impact' => -1,
                            'adaptability_impact' => 1,
                            'cultural_knowledge_impact' => 0,
                        ],
                    ],
                ],
                [
                    'story_text' => 'At lunch, Minji invites you to sit with her friends. The food is already on the table.',
                    'character_name' => 'Minji',
                    'choices' => [
                        [
                            'choice_text' => 'Wait for the older students to start, then say "잘 먹겠습니다" (Jal meokgesseumnida).',
                            'feedback_title' => 'Great approach',
                            'feedback_body' => 'Waiting for elders and saying the meal phrase are small habits that signal respect and shared understanding.',
                            'feedback_category' => 'great',
                            'communication_impact' => 9,
                            'respect_impact' => 10,
                            'adaptability_impact' => 8,
                            'cultural_knowledge_impact' => 9,
                        ],
                        [
                            'choice_text' => 'Start eating immediately so the food does not get cold.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'Practical, but waiting briefly for the group is usually expected. It costs little and helps everyone feel included.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 3,
                            'respect_impact' => 0,
                            'adaptability_impact' => 2,
                            'cultural_knowledge_impact' => 1,
                        ],
                        [
                            'choice_text' => 'Ask Minji politely what the dishes are before eating.',
                            'feedback_title' => 'Good approach',
                            'feedback_body' => 'Curiosity is welcome and asking is a good way to learn. Pair it with the meal phrase and you are on solid ground.',
                            'feedback_category' => 'good',
                            'communication_impact' => 7,
                            'respect_impact' => 6,
                            'adaptability_impact' => 7,
                            'cultural_knowledge_impact' => 6,
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function seedUnitedKingdomScenario(): void
    {
        $this->scenario('everyday-communication-united-kingdom', [
            'title' => "A Neighbour's Invitation",
            'description' => 'You have just moved into a flat in a British town. A neighbour greets you outside and invites you in for tea. How will you respond?',
            'situations' => [
                [
                    'story_text' => 'Your neighbour Sarah smiles and says, "You alright?"',
                    'character_name' => 'Sarah',
                    'choices' => [
                        [
                            'choice_text' => 'Smile and say, "Yeah, thanks, you?"',
                            'feedback_title' => 'Great approach',
                            'feedback_body' => 'In casual British small talk, "You alright?" usually works as a greeting rather than a medical question. A short reply keeps the exchange easy.',
                            'feedback_category' => 'great',
                            'communication_impact' => 10,
                            'respect_impact' => 8,
                            'adaptability_impact' => 9,
                            'cultural_knowledge_impact' => 8,
                        ],
                        [
                            'choice_text' => 'Explain your recent health problems in detail.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'The question is usually a light greeting. A detailed answer can feel heavier than the moment invites.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 2,
                            'respect_impact' => 2,
                            'adaptability_impact' => 1,
                            'cultural_knowledge_impact' => 2,
                        ],
                        [
                            'choice_text' => 'Nod and walk away.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'A nod is polite, but a brief reply is expected. Walking away can seem cold even when you mean no harm.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 1,
                            'respect_impact' => 0,
                            'adaptability_impact' => 0,
                            'cultural_knowledge_impact' => 0,
                        ],
                    ],
                ],
                [
                    'story_text' => 'Inside, Sarah asks, "Cup of tea?"',
                    'character_name' => 'Sarah',
                    'choices' => [
                        [
                            'choice_text' => 'Say, "That\'d be lovely, thanks."',
                            'feedback_title' => 'Great approach',
                            'feedback_body' => 'Accepting a drink is a simple way to be sociable. The warm phrase matches the informal tone of the offer.',
                            'feedback_category' => 'great',
                            'communication_impact' => 9,
                            'respect_impact' => 8,
                            'adaptability_impact' => 8,
                            'cultural_knowledge_impact' => 7,
                        ],
                        [
                            'choice_text' => 'Say, "No, I don\'t drink tea," and change the subject.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'Declining is fine, but a softer reply such as "I\'m alright, thanks" keeps the hospitality feeling warm.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 2,
                            'respect_impact' => 1,
                            'adaptability_impact' => 2,
                            'cultural_knowledge_impact' => 1,
                        ],
                    ],
                ],
                [
                    'story_text' => 'You finish your tea and get ready to leave.',
                    'character_name' => 'Sarah',
                    'choices' => [
                        [
                            'choice_text' => 'Say, "Thanks for the tea, see you soon."',
                            'feedback_title' => 'Great closing',
                            'feedback_body' => 'A specific thank-you and a friendly goodbye leave the visit on a warm note without overstaying.',
                            'feedback_category' => 'great',
                            'communication_impact' => 9,
                            'respect_impact' => 9,
                            'adaptability_impact' => 8,
                            'cultural_knowledge_impact' => 7,
                        ],
                        [
                            'choice_text' => 'Say, "Goodbye," and close the door behind you.',
                            'feedback_title' => 'Could be better',
                            'feedback_body' => 'The words are polite, but the exit feels abrupt. A short thank-you makes the same departure feel much friendlier.',
                            'feedback_category' => 'could_be_better',
                            'communication_impact' => 3,
                            'respect_impact' => 2,
                            'adaptability_impact' => 2,
                            'cultural_knowledge_impact' => 1,
                        ],
                        [
                            'choice_text' => 'Ask if she wants to come to your flat tomorrow.',
                            'feedback_title' => 'Good closing',
                            'feedback_body' => 'This is friendly and shows interest. Let Sarah respond in her own time, and keep the invitation low-pressure.',
                            'feedback_category' => 'good',
                            'communication_impact' => 7,
                            'respect_impact' => 6,
                            'adaptability_impact' => 6,
                            'cultural_knowledge_impact' => 5,
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function seedSouthKoreaQuiz(): void
    {
        $this->quiz('school-social-life-south-korea', [
            'title' => 'School & Social Life, Korean Checkpoint',
            'description' => 'Check your understanding of Korean greetings, honorifics, and school routines.',
            'questions' => [
                [
                    'question_text' => 'Which greeting is the polite default when meeting a teacher or senior?',
                    'options' => [
                        ['option_text' => '안녕하세요 (Annyeonghaseyo)', 'is_correct' => true, 'explanation' => 'Annyeonghaseyo is the polite greeting used in most formal and unfamiliar situations.'],
                        ['option_text' => '안녕 (Annyeong)', 'is_correct' => false, 'explanation' => 'Annyeong is casual and is normally used with close friends or people younger than you.'],
                        ['option_text' => '잘 먹겠습니다 (Jal meokgesseumnida)', 'is_correct' => false, 'explanation' => 'This phrase is said before a meal, not as a greeting.'],
                        ['option_text' => '안녕히 계세요 (Annyeonghi gyeseyo)', 'is_correct' => false, 'explanation' => 'This is a goodbye phrase said to someone who is staying.'],
                    ],
                ],
                [
                    'question_text' => 'What does the title "seonbae" refer to?',
                    'options' => [
                        ['option_text' => 'An older student or colleague', 'is_correct' => true, 'explanation' => 'Seonbae describes someone with more experience or a higher year, while hubae is the younger counterpart.'],
                        ['option_text' => 'A younger student', 'is_correct' => false, 'explanation' => 'The younger counterpart is called hubae.'],
                        ['option_text' => 'A teacher', 'is_correct' => false, 'explanation' => 'Teachers are usually addressed as seonsaengnim.'],
                        ['option_text' => 'A shop owner', 'is_correct' => false, 'explanation' => 'The word is about seniority in a school or workplace, not a shop role.'],
                    ],
                ],
                [
                    'question_text' => 'You are unsure whether to use formal or casual Korean with a new classmate. What is the safer choice?',
                    'options' => [
                        ['option_text' => 'Use the polite form until the other person invites a more casual tone', 'is_correct' => true, 'explanation' => 'Starting politely shows respect and leaves room to become closer later.'],
                        ['option_text' => 'Use casual speech immediately to seem friendly', 'is_correct' => false, 'explanation' => 'Casual speech too early can feel presumptuous, especially with an older classmate.'],
                        ['option_text' => 'Mix both forms in every sentence', 'is_correct' => false, 'explanation' => 'Switching without a reason can confuse the listener.'],
                        ['option_text' => 'Avoid speaking until the other person does', 'is_correct' => false, 'explanation' => 'Silence can be read as disinterest rather than politeness.'],
                    ],
                ],
                [
                    'question_text' => 'Which phrase is commonly said before starting a meal?',
                    'options' => [
                        ['option_text' => '잘 먹겠습니다 (Jal meokgesseumnida)', 'is_correct' => true, 'explanation' => 'It expresses thanks for the food and is commonly said before eating.'],
                        ['option_text' => '안녕하세요 (Annyeonghaseyo)', 'is_correct' => false, 'explanation' => 'This is a greeting, not a meal phrase.'],
                        ['option_text' => '감사합니다 (Gamsahamnida)', 'is_correct' => false, 'explanation' => 'This means thank you, but it is not the usual phrase before a meal.'],
                        ['option_text' => '안녕히 가세요 (Annyeonghi gaseyo)', 'is_correct' => false, 'explanation' => 'This is a goodbye said to someone who is leaving.'],
                    ],
                ],
            ],
        ]);
    }

    private function seedUnitedKingdomQuiz(): void
    {
        $this->quiz('everyday-communication-united-kingdom', [
            'title' => 'Everyday Communication, British Checkpoint',
            'description' => 'Check your understanding of British small talk, understatement, and everyday courtesy.',
            'questions' => [
                [
                    'question_text' => 'What does "You alright?" usually mean in casual British small talk?',
                    'options' => [
                        ['option_text' => 'A friendly greeting', 'is_correct' => true, 'explanation' => 'It usually works like "hello" or "how are you?" rather than a request for a medical update.'],
                        ['option_text' => 'A serious medical question', 'is_correct' => false, 'explanation' => 'The tone is normally light and conversational.'],
                        ['option_text' => 'An invitation to dinner', 'is_correct' => false, 'explanation' => 'It is a greeting, not a specific invitation.'],
                        ['option_text' => 'A complaint about noise', 'is_correct' => false, 'explanation' => 'The phrase is not usually a complaint.'],
                    ],
                ],
                [
                    'question_text' => 'If someone says "Not bad", they often mean:',
                    'options' => [
                        ['option_text' => 'Quite good', 'is_correct' => true, 'explanation' => 'British understatement can make a positive answer sound more muted than it is.'],
                        ['option_text' => 'Very bad', 'is_correct' => false, 'explanation' => 'That would usually be expressed more directly.'],
                        ['option_text' => 'They are angry', 'is_correct' => false, 'explanation' => 'Tone and context matter, but "not bad" is often positive.'],
                        ['option_text' => 'They did not hear you', 'is_correct' => false, 'explanation' => 'The phrase is an answer, not a request to repeat.'],
                    ],
                ],
                [
                    'question_text' => 'What does "Cheers" commonly mean in everyday British speech?',
                    'options' => [
                        ['option_text' => 'Thanks', 'is_correct' => true, 'explanation' => 'It is a common informal way to say thank you, especially for small things.'],
                        ['option_text' => 'Only goodbye', 'is_correct' => false, 'explanation' => 'It can be used when parting, but it also means thanks.'],
                        ['option_text' => 'Please', 'is_correct' => false, 'explanation' => 'Please is a different word and a different social move.'],
                        ['option_text' => 'Sorry', 'is_correct' => false, 'explanation' => 'Sorry is not the usual meaning of cheers.'],
                    ],
                ],
                [
                    'question_text' => 'Someone says, "It\'s a bit of a problem." What might they mean?',
                    'options' => [
                        ['option_text' => 'It may be a serious problem', 'is_correct' => true, 'explanation' => 'Understatement can soften a serious message. Listen for tone and ask for details if needed.'],
                        ['option_text' => 'It is a tiny problem', 'is_correct' => false, 'explanation' => 'The phrase can be deliberately understated, so do not assume it is small.'],
                        ['option_text' => 'They are joking', 'is_correct' => false, 'explanation' => 'It may be serious. Context and tone decide.'],
                        ['option_text' => 'They have already solved it', 'is_correct' => false, 'explanation' => 'The phrase describes a problem, not a solution.'],
                    ],
                ],
            ],
        ]);
    }

    /**
     * @param  array{title: string, description: string, situations: array<int, array{story_text: string, character_name: string, choices: array<int, array<string, mixed>>}>}  $data
     */
    private function scenario(string $journeySlug, array $data): void
    {
        $journey = Journey::where('slug', $journeySlug)->first();

        if (! $journey) {
            return;
        }

        $scenario = Scenario::firstOrCreate(
            ['journey_id' => $journey->id, 'title' => $data['title']],
            [
                'description' => $data['description'],
                'is_published' => true,
                'estimated_duration_minutes' => 5,
            ],
        );

        if ($scenario->situations()->exists()) {
            return;
        }

        $relatedLessonId = $journey->lessons()->where('is_required', true)->value('id');
        $situations = [];

        foreach ($data['situations'] as $index => $situationData) {
            $situations[] = ScenarioSituation::create([
                'scenario_id' => $scenario->id,
                'order' => $index + 1,
                'story_text' => $situationData['story_text'],
                'character_name' => $situationData['character_name'],
                'character_avatar' => null,
                'illustration_url' => null,
                'is_entry' => $index === 0,
            ]);
        }

        foreach ($data['situations'] as $index => $situationData) {
            $nextId = isset($situations[$index + 1]) ? $situations[$index + 1]->id : null;

            foreach ($situationData['choices'] as $choiceData) {
                ScenarioChoice::create([
                    ...$choiceData,
                    'situation_id' => $situations[$index]->id,
                    'next_situation_id' => $nextId,
                    'related_lesson_id' => $relatedLessonId,
                ]);
            }
        }
    }

    /**
     * @param  array{title: string, description: string, questions: array<int, array{question_text: string, options: array<int, array{option_text: string, is_correct: bool, explanation: string}>}>}  $data
     */
    private function quiz(string $journeySlug, array $data): void
    {
        $journey = Journey::where('slug', $journeySlug)->first();

        if (! $journey) {
            return;
        }

        $quiz = Quiz::firstOrCreate(
            ['journey_id' => $journey->id, 'title' => $data['title']],
            [
                'description' => $data['description'],
                'xp_reward' => 120,
                'pass_threshold' => 70,
                'is_published' => true,
            ],
        );

        if ($quiz->questions()->exists()) {
            return;
        }

        foreach ($data['questions'] as $questionIndex => $questionData) {
            $question = QuizQuestion::create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'type' => 'multiple_choice',
                'order' => $questionIndex + 1,
            ]);

            foreach ($questionData['options'] as $optionIndex => $option) {
                QuizOption::create([
                    'question_id' => $question->id,
                    'option_text' => $option['option_text'],
                    'is_correct' => $option['is_correct'],
                    'explanation' => $option['explanation'],
                    'sort_order' => $optionIndex + 1,
                ]);
            }
        }
    }

    /**
     * Empty journeys stay in the database for Admin authoring, but they are not
     * advertised to learners until they have at least one published lesson.
     */
    private function hideEmptyJourneys(): void
    {
        Journey::where('is_published', true)
            ->whereDoesntHave('lessons', fn ($query) => $query->where('is_published', true))
            ->update(['is_published' => false]);
    }
}
