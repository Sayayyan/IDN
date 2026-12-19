<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Security headers for every API response.
 *
 * The API only returns JSON, so it can use a very restrictive CSP. The
 * headers also stop MIME sniffing, framing, and referrer leakage. HSTS is
 * only emitted for HTTPS/production requests so local HTTP development is
 * not affected.
 */
class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'no-referrer');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), browsing-topics=()');
        $response->headers->set(
            'Content-Security-Policy',
            "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        );
        $response->headers->set('Cache-Control', 'no-store');
        $response->headers->remove('X-Powered-By');
        if (function_exists('header_remove')) {
            // PHP's SAPI can add this outside Symfony's header bag.
            header_remove('X-Powered-By');
        }

        if ($request->isSecure() || app()->environment('production')) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        return $response;
    }
}
