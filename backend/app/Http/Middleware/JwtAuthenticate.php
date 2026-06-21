<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tymon\JWTAuth\Facades\JWTAuth;
use Tymon\JWTAuth\Exceptions\TokenExpiredException;
use Tymon\JWTAuth\Exceptions\TokenInvalidException;
use Tymon\JWTAuth\Exceptions\JWTException;

class JwtAuthenticate
{
    public function handle(Request $request, Closure $next): Response
    {
        try {
            $user = JWTAuth::parseToken()->authenticate();

            if (!$user) {
                return $this->unauthorized('User not found.');
            }

            if (!$user->is_active) {
                return $this->forbidden('Your account has been deactivated. Contact an administrator.');
            }

            if ($user->isLocked()) {
                return response()->json([
                    'success'      => false,
                    'message'      => 'Account temporarily locked due to too many failed login attempts.',
                    'locked_until' => $user->locked_until->toIso8601String(),
                ], Response::HTTP_FORBIDDEN);
            }

        } catch (TokenExpiredException) {
            return response()->json([
                'success' => false,
                'message' => 'Token has expired.',
                'code'    => 'TOKEN_EXPIRED',
            ], Response::HTTP_UNAUTHORIZED);

        } catch (TokenInvalidException) {
            return response()->json([
                'success' => false,
                'message' => 'Token is invalid.',
                'code'    => 'TOKEN_INVALID',
            ], Response::HTTP_UNAUTHORIZED);

        } catch (JWTException) {
            return response()->json([
                'success' => false,
                'message' => 'Authorization token not provided.',
                'code'    => 'TOKEN_ABSENT',
            ], Response::HTTP_UNAUTHORIZED);
        }

        return $next($request);
    }

    private function unauthorized(string $message): Response
    {
        return response()->json(['success' => false, 'message' => $message], Response::HTTP_UNAUTHORIZED);
    }

    private function forbidden(string $message): Response
    {
        return response()->json(['success' => false, 'message' => $message], Response::HTTP_FORBIDDEN);
    }
}
