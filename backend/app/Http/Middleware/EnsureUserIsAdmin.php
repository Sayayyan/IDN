<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Restrict a route to administrators. Applied to every /api/admin/* route
 * so the CMS can only be reached with an admin Sanctum token.
 */
class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->isAdmin()) {
            return response()->json([
                'message' => 'This action is restricted to administrators.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
