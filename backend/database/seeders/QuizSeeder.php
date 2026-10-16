<?php

namespace Database\Seeders;

use App\Models\Journey;
use App\Models\Quiz;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use Illuminate\Database\Seeder;

class QuizSeeder extends Seeder
{
    public function run(): void
    {
        $journey = Journey::where('slug', 'meeting-new-people-japan')->first();
        if (! $journey) {
            return;
        }

        $quiz = Quiz::create([
            'journey_id' => $journey->id,
            'title' => 'Meeting New People — Checkpoint',
            'description' => 'Check your understanding of greetings, self-introductions, and formality in Japanese.',
            'xp_reward' => 120,
            'pass_threshold' => 70,
            'is_published' => true,
        ]);

        $questions = [
            [
                'question_text' => 'Which greeting is appropriate when meeting someone for the very first time?',
                'order' => 1,
                'options' => [
                    ['option_text' => 'はじめまして (Hajimemashite)', 'is_correct' => true, 'explanation' => 'Hajimemashite is used specifically the first time you meet someone.'],
                    ['option_text' => 'おはよう (Ohayou)', 'is_correct' => false, 'explanation' => 'Ohayou is a casual morning greeting, not a first-meeting phrase.'],
                    ['option_text' => 'じゃあね (Jaa ne)', 'is_correct' => false, 'explanation' => 'Jaa ne means "see you later" and is used when parting.'],
                    ['option_text' => 'いただきます (Itadakimasu)', 'is_correct' => false, 'explanation' => 'Itadakimasu is said before a meal.'],
                ],
            ],
            [
                'question_text' => 'What does "よろしくおねがいします" (Yoroshiku onegaishimasu) most closely express?',
                'order' => 2,
                'options' => [
                    ['option_text' => 'A request for goodwill as a relationship begins', 'is_correct' => true, 'explanation' => 'It has no exact English equivalent and signals goodwill at the start of a relationship.'],
                    ['option_text' => 'An apology for being late', 'is_correct' => false, 'explanation' => 'That would be すみません (Sumimasen) or ごめんなさい.'],
                    ['option_text' => 'A formal goodbye', 'is_correct' => false, 'explanation' => 'Goodbyes use phrases such as さようなら or また明日.'],
                    ['option_text' => 'A thank-you for a gift', 'is_correct' => false, 'explanation' => 'A thank-you would be ありがとうございます.'],
                ],
            ],
            [
                'question_text' => 'When you are unsure about the right level of formality, what is generally the safer choice?',
                'order' => 3,
                'options' => [
                    ['option_text' => 'Use the more formal option until closeness is established', 'is_correct' => true, 'explanation' => 'Choosing the more formal register shows respect and can be softened later.'],
                    ['option_text' => 'Use the most casual option to seem friendly', 'is_correct' => false, 'explanation' => 'Being overly casual too early can come across as presumptuous.'],
                    ['option_text' => 'Avoid speaking until the other person does', 'is_correct' => false, 'explanation' => 'Silence may be read as disinterest rather than politeness.'],
                    ['option_text' => 'Mix formal and casual randomly', 'is_correct' => false, 'explanation' => 'Inconsistent register can confuse the listener.'],
                ],
            ],
            [
                'question_text' => 'Which phrase is described as having no direct English equivalent?',
                'order' => 4,
                'options' => [
                    ['option_text' => 'よろしくおねがいします (Yoroshiku onegaishimasu)', 'is_correct' => true, 'explanation' => 'Its meaning shifts with context and cannot be translated one-to-one.'],
                    ['option_text' => 'こんにちは (Konnichiwa)', 'is_correct' => false, 'explanation' => 'Konnichiwa maps cleanly to "hello" or "good afternoon".'],
                    ['option_text' => 'すみません (Sumimasen)', 'is_correct' => false, 'explanation' => 'It has close equivalents such as "excuse me" or "sorry".'],
                    ['option_text' => 'おはようございます (Ohayou gozaimasu)', 'is_correct' => false, 'explanation' => 'This corresponds directly to "good morning".'],
                ],
            ],
        ];

        foreach ($questions as $questionData) {
            $question = QuizQuestion::create([
                'quiz_id' => $quiz->id,
                'question_text' => $questionData['question_text'],
                'type' => 'multiple_choice',
                'order' => $questionData['order'],
            ]);

            foreach ($questionData['options'] as $index => $option) {
                QuizOption::create([
                    'question_id' => $question->id,
                    'option_text' => $option['option_text'],
                    'is_correct' => $option['is_correct'],
                    'explanation' => $option['explanation'],
                    'sort_order' => $index + 1,
                ]);
            }
        }
    }
}
