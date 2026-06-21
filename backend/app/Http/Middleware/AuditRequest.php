<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\AuditLog;

class AuditRequest
{
    private const AUDITABLE_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

    public function handle(Request $request, Closure $next, string $action = null): Response
    {
        $response = $next($request);

        if (!config('sms.audit.enabled', true)) {
            return $response;
        }

        if (!in_array($request->method(), self::AUDITABLE_METHODS)) {
            return $response;
        }

        try {
            AuditLog::create([
                'user_id'         => auth('api')->id(),
                'action'          => $action ?? $this->inferAction($request),
                'ip_address'      => $request->ip(),
                'user_agent'      => $request->userAgent(),
                'url'             => $request->fullUrl(),
                'method'          => $request->method(),
                'response_status' => $response->getStatusCode(),
                'description'     => "API {$request->method()} {$request->path()}",
                'created_at'      => now(),
            ]);
        } catch (\Exception $e) {
            // Never let audit failure break the request
            logger()->error('Audit log failure: ' . $e->getMessage());
        }

        return $response;
    }

    private function inferAction(Request $request): string
    {
        $parts    = array_filter(explode('/', $request->path()));
        $resource = end($parts) ?: 'resource';
        return strtolower($request->method()) . '_' . $resource;
    }
}
