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
];
