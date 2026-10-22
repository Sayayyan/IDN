<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Force API requests to be treated as JSON.
 *
 * Without this, an unauthenticated request that does not send an
 * "Accept: application/json" header makes Laravel's auth middleware try to
 * redirect to a named "login" route. The API has no such route, so the
 * request ends in a 500 (and, with debug enabled, a full stack trace).
 * Normalising the header makes auth/validation failures return proper
 * 401/422 JSON responses instead.
 */
class ForceJsonResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->is('api/*')) {
            $request->headers->set('Accept', 'application/json');
        }

        return $next($request);
    }
}
