<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Usage in routes:  middleware('role:admin')
     *                   middleware('role:admin,teacher')
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = auth('api')->user();

        if (!$user) {
            return response()->json(['success' => false, 'message' => 'Unauthenticated.'], 401);
        }

        foreach ($roles as $role) {
            if ($user->hasRole(trim($role))) {
                return $next($request);
            }
        }

        return response()->json([
            'success'        => false,
            'message'        => 'Forbidden. You do not have the required role to access this resource.',
            'required_roles' => $roles,
            'your_role'      => $user->getPrimaryRole(),
        ], Response::HTTP_FORBIDDEN);
    }
}
