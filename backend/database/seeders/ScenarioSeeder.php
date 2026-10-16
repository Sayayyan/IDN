<?php

namespace Database\Seeders;

use App\Models\Journey;
use App\Models\Scenario;
use App\Models\ScenarioChoice;
use App\Models\ScenarioSituation;
use Illuminate\Database\Seeder;

class ScenarioSeeder extends Seeder
{
    public function run(): void
    {
        $journey = Journey::where('slug', 'meeting-new-people-japan')->first();
        if (! $journey) {
            return;
        }

        $scenario = Scenario::create([
            'journey_id' => $journey->id,
            'title' => 'First Day at School',
            'description' => 'You are a new exchange student at a Japanese high school. A classmate approaches you during break. How will you respond?',
            'is_published' => true,
        ]);

        // Situation 1: entry
        $s1 = ScenarioSituation::create([
            'scenario_id' => $scenario->id,
            'order' => 1,
            'story_text' => "It's your first day. During the lunch break, a boy with a friendly smile walks up to your desk.",
            'character_name' => 'Haruto',
            'character_avatar' => null,
            'illustration_url' => null,
            'is_entry' => true,
        ]);

        $s2 = ScenarioSituation::create([
            'scenario_id' => $scenario->id,
            'order' => 2,
            'story_text' => 'Haruto nods and gestures toward an empty seat. He seems to want to know more about you.',
            'character_name' => 'Haruto',
            'character_avatar' => null,
            'illustration_url' => null,
            'is_entry' => false,
        ]);

        $s3 = ScenarioSituation::create([
            'scenario_id' => $scenario->id,
            'order' => 3,
            'story_text' => 'The bell rings. Haruto waves and heads back to his seat.',
            'character_name' => 'Haruto',
            'character_avatar' => null,
            'illustration_url' => null,
            'is_entry' => false,
        ]);

        // Choices for S1
        ScenarioChoice::create([
            'situation_id' => $s1->id,
            'choice_text' => 'Bow slightly and say "Hajimemashite. Watashi wa [name] desu."',
            'feedback_title' => 'Great approach',
            'feedback_body' => 'A small bow with a formal self-introduction fits the context well. In many Japanese school situations, this signals respect and awareness of social setting.',
            'feedback_category' => 'great',
            'communication_impact' => 10,
            'respect_impact' => 10,
            'adaptability_impact' => 8,
            'cultural_knowledge_impact' => 8,
            'next_situation_id' => $s2->id,
        ]);

        ScenarioChoice::create([
            'situation_id' => $s1->id,
            'choice_text' => 'Smile and say "Hi! I\'m [name]. Nice to meet you!"',
            'feedback_title' => 'Good approach, with a note',
            'feedback_body' => 'Friendly and warm. In casual settings this is fine, but depending on context a slightly more formal phrasing may be expected on a first meeting in Japan.',
            'feedback_category' => 'good',
            'communication_impact' => 7,
            'respect_impact' => 5,
            'adaptability_impact' => 6,
            'cultural_knowledge_impact' => 4,
            'next_situation_id' => $s2->id,
        ]);

        ScenarioChoice::create([
            'situation_id' => $s1->id,
            'choice_text' => 'Look at your phone and pretend not to notice him.',
            'feedback_title' => 'Could be better',
            'feedback_body' => 'Ignoring someone who approaches you directly may come across as dismissive. Even a brief acknowledgment shows respect and helps avoid misunderstanding.',
            'feedback_category' => 'could_be_better',
            'communication_impact' => -2,
            'respect_impact' => -5,
            'adaptability_impact' => 0,
            'cultural_knowledge_impact' => 0,
            'next_situation_id' => $s2->id,
        ]);

        // Choices for S2
        ScenarioChoice::create([
            'situation_id' => $s2->id,
            'choice_text' => 'Say "Yoroshiku onegaishimasu" and ask about the class.',
            'feedback_title' => 'Great approach',
            'feedback_body' => 'Using "yoroshiku onegaishimasu" here shows cultural awareness. It signals you understand the relationship is beginning and you ask for goodwill — a phrase with no real English equivalent.',
            'feedback_category' => 'great',
            'communication_impact' => 9,
            'respect_impact' => 9,
            'adaptability_impact' => 8,
            'cultural_knowledge_impact' => 10,
            'next_situation_id' => $s3->id,
        ]);

        ScenarioChoice::create([
            'situation_id' => $s2->id,
            'choice_text' => 'Ask "What\'s your name?" directly.',
            'feedback_title' => 'Good approach',
            'feedback_body' => 'Asking directly is fine and clear. In many situations, leading with yoroshiku first softens the exchange, but curiosity is still welcomed.',
            'feedback_category' => 'good',
            'communication_impact' => 6,
            'respect_impact' => 5,
            'adaptability_impact' => 6,
            'cultural_knowledge_impact' => 3,
            'next_situation_id' => $s3->id,
        ]);

        // Choices for S3 (final, next_situation_id null = end)
        ScenarioChoice::create([
            'situation_id' => $s3->id,
            'choice_text' => 'Bow lightly and say "Mata ashita" (See you tomorrow).',
            'feedback_title' => 'Great closing',
            'feedback_body' => 'A light bow and a warm closing phrase leaves a positive impression. Acknowledging the end of an exchange matters as much as the start.',
            'feedback_category' => 'great',
            'communication_impact' => 8,
            'respect_impact' => 8,
            'adaptability_impact' => 7,
            'cultural_knowledge_impact' => 8,
            'next_situation_id' => null,
        ]);

        ScenarioChoice::create([
            'situation_id' => $s3->id,
            'choice_text' => 'Wave and say "Bye!"',
            'feedback_title' => 'Good closing',
            'feedback_body' => 'Friendly and clear. A wave works in casual school settings, though a slight bow may feel more natural to classmates.',
            'feedback_category' => 'good',
            'communication_impact' => 5,
            'respect_impact' => 4,
            'adaptability_impact' => 5,
            'cultural_knowledge_impact' => 2,
            'next_situation_id' => null,
        ]);
    }
}
