<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Removes semicolons from learner-facing copy and corrects one confusing
 * spatial detail in the Indonesian home-visit mission.
 *
 * Semicolons made several sentences harder to scan, especially on small
 * screens. The replacements below split those sentences at the semicolon so
 * each idea stands on its own. Rows are matched on a short fragment, so an
 * Admin edit that no longer contains the fragment is left alone.
 */
return new class extends Migration
{
    /**
     * @var array<string, array<string, array<string, string>>>
     */
    private const REPLACEMENTS = [
        'lesson_sections' => [
            'content' => [
                'conversation; this is commonly' => 'conversation. This is commonly',
                'flattery; it is a shared map' => 'flattery. It is a shared map',
                'greeting; the depth depends' => 'greeting. The depth depends',
                'quick; with older people' => 'quick. With older people',
                'conversation; people simply notice' => 'conversation. People simply notice',
                'places; they are one way' => 'places. They are one way',
                'abrupt; taking a little' => 'abrupt. Taking a little',
                'from; “Indonesia” covers' => 'from. “Indonesia” covers',
                'perfect; it is about showing' => 'perfect. It is about showing',
                'brief; it does not always' => 'brief. It does not always',
                'itself; it is the situation' => 'itself. It is the situation',
                'answer; a short reply' => 'answer. A short reply',
                'Watashi wa Sofian desu' => 'Watashi wa [nama] desu',
                'Nama saya Sofian' => 'Nama saya [nama]',
            ],
        ],
        'culture_insights' => [
            'body' => [
                'cold; accepting it gracefully' => 'cold. Accepting it gracefully',
                'praise; "not terrible"' => 'praise. "Not terrible"',
                'situations; it simply keeps' => 'situations. It simply keeps',
            ],
        ],
        'lesson_practices' => [
            'culture_note' => [
                'The reply is not fixed: a short answer' => 'The reply is not fixed. A short answer',
            ],
        ],
        'quiz_options' => [
            'explanation' => [
                'serious; context and tone' => 'serious. Context and tone',
            ],
        ],
        'scenario_situations' => [
            'story_text' => [
                'just behind her' => 'just in front of her',
            ],
        ],
        'comparison_entries' => [
            'content' => [
                'introduction; classmates may' => 'introduction. Classmates may',
                'one another; a classmate may' => 'one another. A classmate may',
                'fit better; do not add' => 'fit better. Do not add',
                'cue or ask; a nod and greeting' => 'cue or ask. A nod and greeting',
                "requirement; follow the teacher's" => "requirement. Follow the teacher's",
                'give space; do not assume' => 'give space. Do not assume',
            ],
            'content_id' => [
                'perkenalan; teman sebaya' => 'perkenalan. Teman sebaya',
                'saling menyapa; teman sebaya' => 'saling menyapa. Teman sebaya',
                'lebih sesuai; tidak semua' => 'lebih sesuai. Tidak semua',
                'tanyakan; anggukan dan' => 'tanyakan. Anggukan dan',
                'bukan keharusan; ikuti' => 'bukan keharusan. Ikuti',
                'beri ruang; jangan' => 'beri ruang. Jangan',
            ],
            'context_note' => [
                'formality; follow the host' => 'formality. Follow the host',
                'exercise; if unsure' => 'exercise. If unsure',
                'gestures; it does not prescribe' => 'gestures. It does not prescribe',
            ],
            'context_note_id' => [
                'formalitas; ikuti' => 'formalitas. Ikuti',
                'lanjut; jika ragu' => 'lanjut. Jika ragu',
                'pertama; tidak menetapkan' => 'pertama. Tidak menetapkan',
            ],
            'source_note' => [
                'material; not an external citation' => 'material. It is not an external citation',
            ],
        ],
    ];

    public function up(): void
    {
        $this->apply(false);
    }

    public function down(): void
    {
        $this->apply(true);
    }

    private function apply(bool $reverse): void
    {
        foreach (self::REPLACEMENTS as $table => $columns) {
            foreach ($columns as $column => $replacements) {
                if ($reverse) {
                    $replacements = array_flip($replacements);
                }

                foreach ($replacements as $from => $to) {
                    $rows = DB::table($table)
                        ->where($column, 'like', '%'.$from.'%')
                        ->get();

                    foreach ($rows as $row) {
                        DB::table($table)->where('id', $row->id)->update([
                            $column => str_replace($from, $to, $row->{$column}),
                        ]);
                    }
                }
            }
        }
    }
};
