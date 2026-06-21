<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class TwoFactorMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth('api')->user();

        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        // If user hasn't enabled 2FA, skip this middleware
        if (!$user->two_factor_enabled) {
            return $next($request);
        }

        // Check the '2fa_verified' claim in the JWT payload
        try {
            $payload       = auth('api')->payload();
            $twoFaVerified = (bool) $payload->get('2fa_verified', false);
        } catch (\Exception) {
            $twoFaVerified = false;
        }

        if (!$twoFaVerified) {
            return response()->json([
                'success'             => false,
                'message'             => 'Two-factor authentication verification required.',
                'code'                => '2FA_REQUIRED',
                'two_factor_required' => true,
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
