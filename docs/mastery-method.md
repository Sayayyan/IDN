# Mastery indicators — method v1

## Purpose and scope

`GET /api/me/mastery` (Sanctum authentication) derives a read-only view from the signed-in user's existing records. These are **in-app coverage and observed-performance indicators**, not scientific, psychometric, language-proficiency, or real-world cultural-competence measurements. The four dimensions are not comparable scales. Do not combine them into a single ability score, rank cultures/people, or interpret a small sample as reliable mastery.

Scope is the **entire currently published catalog across all countries**, including cultures not yet started, not just the active country. There is no country filter. Lessons, missions (scenarios), and quizzes must be published and belong to a published journey in a published country. Optional journeys are included except in the practice denominator below. No client-supplied user ID is used.

There is no migration, score persistence, snapshot/history, XP award, progression mutation, or inferred topic mapping. Existing `user_journey_progress.language_score`, `culture_score`, and `communication_score`, mission impact totals, pass flags, and knowledge-check results are not used. The current Quiz model has no separate purpose discriminator; published `quizzes` are the final-challenge sources. If lesson checks are later stored there, their purpose must be explicitly excluded in a new method version.

## Exact formulas

Scores use full-precision intermediate arithmetic and are rounded **once to one decimal place** at output (PHP `round`). Each dimension exposes `numerator`, `denominator`, `evidenceCount`, and a human-readable `method`; numerator is serialized to six decimal places at most. All scores are 0–100 or `null`.

### `learningFoundation` — coverage, not ability

- Eligible units: required (`lessons.is_required=true`), published lessons in the published hierarchy. The journey itself need not be required.
- Numerator: number of eligible lessons with this user's `user_lesson_progress.completed_at IS NOT NULL`.
- Denominator: number of eligible lessons, including untouched lessons.
- Score: `100 × numerator / denominator`; `null` if denominator is zero.
- `evidenceCount`: numerator (completed eligible lessons). Starting/opening a material is not completion.
- A nonempty catalog with no completions returns score **0**, evidenceCount **0**. This means zero coverage, not inability.

### `practiceCoverage` — coverage, not practice accuracy

- Eligible units: **required published journeys with at least one published lesson**, in published countries. That lesson may be optional. Empty journeys and journeys containing only draft lessons are excluded.
- Numerator: number of eligible journeys with this user's `user_journey_progress.practice_completed_at IS NOT NULL`.
- Denominator: number of eligible journeys, including untouched journeys.
- Score: `100 × numerator / denominator`; `null` if denominator is zero.
- `evidenceCount`: numerator. Zero with eligible journeys means zero coverage, not inability. No solved-word count or practice accuracy is inferred from the completion marker.

### `missionApplication` — observed authored-feedback points

1. For each eligible published mission, select this user's **latest completed attempt**, requiring both `is_completed=true` and non-null `completed_at`.
2. Latest means `completed_at DESC, id DESC`. Selection happens **before** inspecting feedback. Incomplete newer attempts never replace completed evidence. A new completed attempt replaces the entire older branch, including recovery or regression.
3. Use only logged selections whose choice exists, whose choice belongs to the logged situation, and whose situation belongs to that mission. Map feedback: `great=100`, `good=65`, `could_be_better=30`. Missing/deleted/mismatched choices and unknown categories are excluded.
4. Numerator: sum of these points. Denominator: valid logged decisions across all selected attempts. Score: `numerator / denominator`; `null` if no valid decisions. `evidenceCount`: valid decisions.

This is **decision-weighted**, not an average of mission totals or mission averages; longer visited paths contribute more observations. Unvisited alternatives contribute nothing. Authored feedback categories are contextual judgements; their assigned points are a product convention, not a validated scale. Empty latest logs produce no score and do not revive old evidence. Current choice categories are used; editing/deleting content can change the derived result.

### `finalChallenge` — observed latest quiz performance

1. For each eligible published quiz, select this user's latest attempt with non-null `completed_at`, ordered `completed_at DESC, id DESC`, before validating the score.
2. Accept only known `score` and `total`, with `total > 0` and `0 <= score <= total`. `score` is the server-recorded correct-answer count, not a percentage. A valid zero score is included. An invalid latest attempt is excluded; do not fall back to an older valid result.
3. Numerator: sum of `100 × score / total` over valid selected attempts. Denominator: number of valid selected attempts (one per quiz). Score: `numerator / denominator`; `null` with no valid attempts. `evidenceCount`: denominator.

Each quiz has **equal weight**, independent of question count. Example: 1/2 and 9/10 yield `(50 + 90) / 2 = 70`, not 10/12. Use stored attempt counts, not today's question count; no answer keys or correctness details are returned. Historical malformed scores outside the valid range are excluded, but this service cannot certify historical grading integrity or content equivalence.

## Evidence summary semantics

All counters are restricted to this user and the published hierarchy:

- `materialsCompleted`: distinct completed published lessons, required **and optional**. May exceed the foundation numerator.
- `practiceJourneysCompleted`: completed practice markers for eligible practice journeys; equals the practice numerator.
- `missionsCompleted`: number of distinct missions with a selected completed attempt, including attempts with empty/invalid decision logs; this is not the lifetime number of retries or a valid-decision count.
- `quizAttemptsCompleted`: **all completed attempt rows** on eligible quizzes, including retries and invalid numeric results. This is an activity count, not the final-challenge denominator.

Sparse data is visible through `evidenceCount=0` and null performance scores. Evidence counts are not confidence intervals. Catalog publication/additions and corrections can change coverage and performance without new learner activity. These indicators do not unlock stages or award stamps.

## Response contract

```json
{
  "data": {
    "disclaimer": "These indicators describe in-app learning coverage and observed performance ...",
    "dimensions": [
      {
        "key": "learningFoundation",
        "score": 50,
        "evidenceCount": 2,
        "numerator": 2,
        "denominator": 4,
        "method": "100 × completed required published materials / all required published materials. Coverage, not ability."
      }
    ],
    "evidence": {
      "materialsCompleted": 3,
      "practiceJourneysCompleted": 1,
      "missionsCompleted": 2,
      "quizAttemptsCompleted": 4
    }
  }
}
```

The actual dimensions array always contains four entries in this order: learningFoundation, practiceCoverage, missionApplication, finalChallenge. Labels are localized in the standalone `/mastery` page. Numerator/denominator are additive evidence fields; the API returns no attempt histories, choices, questions, answer keys, or unseen feedback. Data is recomputed with aggregate/batched queries and latest-attempt subqueries, not by loading full attempt histories.
