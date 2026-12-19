<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Requests\Admin\UpdateUserRequest;
use App\Http\Resources\AdminUserResource;
use App\Models\User;
use App\Services\XpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class AdminUserController extends Controller
{
    public function __construct(private readonly XpService $xp) {}

    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->with(['journeyProgress:id,user_id,status'])
            ->withCount(['lessonProgress', 'scenarioAttempts', 'quizAttempts'])
            ->when($request->input('search'), function ($q, $search): void {
                $q->where(function ($q) use ($search): void {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($request->input('role'), fn ($q, $role) => $q->where('role', $role))
            ->latest()
            ->paginate(20);

        return response()->json([
            'data' => AdminUserResource::collection($users->items()),
            'meta' => [
                'page' => $users->currentPage(),
                'perPage' => $users->perPage(),
                'total' => $users->total(),
                'lastPage' => $users->lastPage(),
            ],
        ]);
    }

    public function show(Request $request, User $user): JsonResponse
    {
        $user->load(['journeyProgress.journey:id,title,slug', 'profile'])
            ->loadCount(['lessonProgress', 'scenarioAttempts', 'quizAttempts', 'xpTransactions']);

        return response()->json([
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'xpTotal' => $user->xp_total,
                'level' => $user->level,
                'emailVerifiedAt' => $user->email_verified_at,
                'createdAt' => $user->created_at,
                'lessonsCompleted' => $user->lesson_progress_count,
                'scenarioAttempts' => $user->scenario_attempts_count,
                'quizAttempts' => $user->quiz_attempts_count,
                'journeyProgress' => $user->journeyProgress->map(fn ($p) => [
                    'journeyId' => $p->journey_id,
                    'journeyTitle' => $p->journey?->title,
                    'status' => $p->status,
                    'completedAt' => $p->completed_at,
                ]),
            ],
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        $user->update($request->validated());

        return response()->json([
            'data' => (new AdminUserResource($user->fresh()->load(['journeyProgress:id,user_id,status'])))->toArray($request),
            'message' => 'User updated.',
        ]);
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($request->user()->is($user)) {
            return response()->json([
                'message' => 'You cannot delete your own account from the admin panel.',
            ], 422);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted.'], 204);
    }

    /** Re-sync XP/level for a user from the ledger (repair tool). */
    public function recalculateXp(Request $request, User $user): JsonResponse
    {
        $this->xp->syncUserAggregate($user);

        return response()->json([
            'data' => [
                'xpTotal' => $user->fresh()->xp_total,
                'level' => $user->fresh()->level,
            ],
            'message' => 'XP recalculated.',
        ]);
    }
}
