<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAccountApproval
{
    /**
     * Handle an incoming request.
     *
     * This middleware ensures that only approved users can access protected routes.
     * Unapproved users will receive a 403 Forbidden response.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth('api')->user();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        // Admins can bypass approval check
        if ($user->hasRole('admin')) {
            return $next($request);
        }

        // Check if user account is approved
        if ($user->approval_status !== 'approved') {
            return response()->json([
                'success' => false,
                'message' => 'Your account is pending approval. Please wait for administrator approval.',
                'approval_status' => $user->approval_status,
                'rejection_reason' => $user->rejection_reason ?? null,
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}