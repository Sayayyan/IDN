<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Corrects seeded cultural copy on existing installations.
 *
 * Two kinds of statement are replaced:
 *
 *  1. the claim that the expected answer to "Apa kabar?" is always "Baik",
 *     which presented a courtesy reply as a rule; the replacement keeps the
 *     same teaching point ("how are you?" is a common opener) without
 *     telling learners what they must answer;
 *  2. a few absolute cultural claims ("is rude", "is not impolite", "deeply
 *     valued", "always acceptable") that read as universal facts, rewritten
 *     as contextual statements.
 *
 * Rows are matched on the exact old copy, so an Admin edit is left alone and
 * re-running the migration is a no-op.
 */
return new class extends Migration
{
    /** @var array<string, string> old expression `usage_explanation` => corrected copy */
    private const EXPRESSION_COPY = [
        'A general, friendly greeting borrowed from Indonesian. Casual but widely understood.' => 'A friendly, all-purpose greeting. Common with peers and in informal settings.',

        'A common, polite way to ask after someone. The expected answer is "Baik" (good) even if things are not perfect.' => 'A common way to ask after someone, used in many everyday conversations. The response can vary depending on the situation and how close you are to the person.',

        'Only for close friends of similar age. Using it with an elder is rude.' => 'Common between close friends of similar age. With someone older or in a formal setting, the polite form 안녕하세요 is the safer choice.',
    ];

    /** @var array<string, string> old lesson section `content` => corrected copy */
    private const SECTION_COPY = [
        'Use time-of-day greetings, add Pak/Bu/Kak when appropriate, and offer the right hand. The expected answer to "Apa kabar?" is simply "Baik", even on a difficult day.' => 'Use time-of-day greetings, add Pak/Bu/Kak when appropriate, and offer the right hand. A greeting like "Apa kabar?" can be both a warm opener and a real question, and the reply can be adjusted to the situation rather than being fixed.',

        "A light bow commonly accompanies a greeting; the depth depends on formality and setting. In casual student contexts a nod is often enough. A handshake may be offered to visitors, and following the other person's lead is always acceptable." => "A light bow commonly accompanies a greeting; the depth depends on formality and setting. In casual student contexts a nod is often enough. A handshake may be offered to visitors, and following the other person's lead is usually a safe choice.",
    ];

    /** @var array<string, string> old culture insight `body` => corrected copy */
    private const INSIGHT_COPY = [
        'In Korea, asking someone\'s age early in a relationship is not impolite, it is how people figure out which speech level and titles to use. Hierarchy by age is woven into everyday speech.' => 'In Korea, asking someone\'s age early in a relationship is commonly not considered impolite: it is how people work out which speech level and titles to use. Hierarchy by age shapes much of everyday speech.',

        'When greeting someone older, it is common to use "Pak" (Bapak, for men) or "Bu" (Ibu, for women) before their name. This small gesture signals respect for seniority, which is deeply valued across the archipelago.' => 'When greeting someone older, it is common to use "Pak" (Bapak, for men) or "Bu" (Ibu, for women) before their name. This small gesture signals respect for seniority, which is commonly valued across the archipelago.',
    ];

    public function up(): void
    {
        foreach (self::EXPRESSION_COPY as $old => $new) {
            DB::table('expressions')->where('usage_explanation', $old)->update(['usage_explanation' => $new]);
        }

        foreach (self::SECTION_COPY as $old => $new) {
            DB::table('lesson_sections')->where('content', $old)->update(['content' => $new]);
        }

        foreach (self::INSIGHT_COPY as $old => $new) {
            DB::table('culture_insights')->where('body', $old)->update(['body' => $new]);
        }
    }

    public function down(): void
    {
        foreach (self::EXPRESSION_COPY as $old => $new) {
            DB::table('expressions')->where('usage_explanation', $new)->update(['usage_explanation' => $old]);
        }

        foreach (self::SECTION_COPY as $old => $new) {
            DB::table('lesson_sections')->where('content', $new)->update(['content' => $old]);
        }

        foreach (self::INSIGHT_COPY as $old => $new) {
            DB::table('culture_insights')->where('body', $new)->update(['body' => $old]);
        }
    }
};
