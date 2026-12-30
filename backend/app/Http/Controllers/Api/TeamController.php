<?php

namespace App\Http\Controllers\Api;

use App\Models\Team;
use App\Models\TeamMember;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Team Board: cross-school teams ranked by their members' combined XP.
 *
 * A learner belongs to at most one team. Points are computed from the XP
 * ledger on every read, so the ranking can never disagree with it.
 */
class TeamController extends Controller
{
    /** Leaderboard plus the caller's own team. */
    public function index(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->board($request->user())]);
    }

    /** Create a team and join it as its first member. */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:3', 'max:60', Rule::unique('teams', 'name')],
            'school' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:280'],
        ]);

        $this->ensureNotInTeam($user);

        DB::transaction(function () use ($user, $validated) {
            $team = Team::create([
                'name' => trim($validated['name']),
                'slug' => $this->uniqueSlug($validated['name']),
                'school' => $validated['school'] ?? null,
                'description' => $validated['description'] ?? null,
                'created_by' => $user->id,
            ]);

            TeamMember::create([
                'team_id' => $team->id,
                'user_id' => $user->id,
                'school' => $validated['school'] ?? null,
                'joined_at' => now(),
            ]);
        });

        return response()->json(['data' => $this->board($user)], 201);
    }

    /** Join an existing team that still has room. */
    public function join(Request $request, Team $team): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'school' => ['nullable', 'string', 'max:120'],
        ]);

        $this->ensureNotInTeam($user);

        DB::transaction(function () use ($team, $user, $validated) {
            $locked = Team::whereKey($team->id)->lockForUpdate()->firstOrFail();
            if ($locked->members()->count() >= Team::MAX_MEMBERS) {
                abort(response()->json([
                    'code' => 'TEAM_FULL',
                    'message' => 'This team is already full.',
                ], 409));
            }

            TeamMember::create([
                'team_id' => $locked->id,
                'user_id' => $user->id,
                'school' => $validated['school'] ?? null,
                'joined_at' => now(),
            ]);
        });

        return response()->json(['data' => $this->board($user)]);
    }

    /** Leave the current team. An empty learner-made team is removed. */
    public function leave(Request $request): JsonResponse
    {
        $user = $request->user();
        $membership = TeamMember::where('user_id', $user->id)->first();

        if ($membership !== null) {
            DB::transaction(function () use ($membership) {
                $team = $membership->team;
                $membership->delete();

                if ($team !== null && $team->created_by !== null && $team->members()->doesntExist()) {
                    $team->delete();
                }
            });
        }

        return response()->json(['data' => $this->board($user)]);
    }

    private function ensureNotInTeam(User $user): void
    {
        if (TeamMember::where('user_id', $user->id)->exists()) {
            abort(response()->json([
                'code' => 'ALREADY_IN_TEAM',
                'message' => 'Leave your current team before joining another one.',
            ], 409));
        }
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'team';
        $slug = $base;
        $suffix = 2;

        while (Team::where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix++;
        }

        return $slug;
    }

    /**
     * @return array{teams: list<array<string, mixed>>, myTeamId: int|null, maxMembers: int}
     */
    private function board(User $user): array
    {
        $myTeamId = TeamMember::where('user_id', $user->id)->value('team_id');

        $teams = Team::query()
            ->with(['members' => fn ($query) => $query->with('user:id,name,xp_total')->orderBy('joined_at')])
            ->get()
            ->map(function (Team $team) use ($myTeamId): array {
                $members = $team->members->filter(fn (TeamMember $member) => $member->user !== null);
                $schools = $members->pluck('school')->push($team->school)->filter()->map(fn ($school) => Str::lower(trim($school)))->unique();

                return [
                    'id' => $team->id,
                    'name' => $team->name,
                    'slug' => $team->slug,
                    'school' => $team->school,
                    'description' => $team->description,
                    'memberCount' => $members->count(),
                    'schoolCount' => $schools->count(),
                    'points' => (int) $members->sum(fn (TeamMember $member) => $member->user->xp_total),
                    'isMine' => $myTeamId !== null && (int) $myTeamId === $team->id,
                    'isFull' => $members->count() >= Team::MAX_MEMBERS,
                    'members' => $members->map(fn (TeamMember $member) => [
                        'name' => $member->user->name,
                        'xp' => (int) $member->user->xp_total,
                        'school' => $member->school,
                    ])->values()->all(),
                    'createdAt' => $team->created_at?->toIso8601String(),
                ];
            })
            ->sort(fn (array $a, array $b) => [$b['points'], $b['memberCount'], $a['name']] <=> [$a['points'], $a['memberCount'], $b['name']])
            ->values();

        $rank = 0;

        return [
            'teams' => $teams->map(function (array $team) use (&$rank): array {
                return ['rank' => ++$rank] + $team;
            })->all(),
            'myTeamId' => $myTeamId !== null ? (int) $myTeamId : null,
            'maxMembers' => Team::MAX_MEMBERS,
        ];
    }
}
