<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Gamification rules
    |--------------------------------------------------------------------------
    |
    | XP values are defined here so they can be tuned without touching the
    | services. The XP ledger remains the single source of truth.
    |
    */

    'lesson_xp' => (int) env('GAMIFICATION_LESSON_XP', 20),

    /*
    | Practice ("Latihan") rewards. `practice_item_xp` is granted once per
    | required exercise that the backend graded as correct, and
    | `practice_xp` is granted once when the whole practice stage for a
    | journey is finished. Both go through the idempotent XP ledger.
    */

    'practice_item_xp' => (int) env('GAMIFICATION_PRACTICE_ITEM_XP', 10),

    'practice_xp' => (int) env('GAMIFICATION_PRACTICE_XP', 30),

    /*
    |--------------------------------------------------------------------------
    | Cross-Cultural Challenge ("Tantangan Lintas Budaya")
    |--------------------------------------------------------------------------
    |
    | Granted once per published challenge, on the first authoritative
    | completion. Replays and refreshes are no-ops (see CrossCulturalService).
    */

    'cross_cultural_xp' => (int) env('GAMIFICATION_CROSS_CULTURAL_XP', 150),

    /*
    |--------------------------------------------------------------------------
    | Explorer titles
    |--------------------------------------------------------------------------
    |
    | Purely descriptive names for the XP levels, so "Level 1" also tells the
    | learner where they are in the journey. Level thresholds are unchanged
    | (see XpService::LEVEL_STEP). Kept in config so they can be tuned
    | without touching components; localized in the frontend catalog.
    */

    'level_titles' => [
        1 => 'Newcomer',
        2 => 'Curious Learner',
        3 => 'Culture Explorer',
        4 => 'Culture Navigator',
        5 => 'Culture Connector',
        6 => 'Global Explorer',
        7 => 'Culture Ambassador',
    ],
];
