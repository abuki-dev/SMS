<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\AuditLog;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\Attendance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Get live dashboard statistics
     */
    public function stats(): JsonResponse
    {
        $stats = [
            'users' => [
                'total_students' => User::role('student')->approved()->count(),
                'total_teachers' => User::role('teacher')->approved()->count(),
                'total_admins' => User::role('admin')->count(),
                'pending_requests' => User::pending()->count(),
                'total_users' => User::count(),
            ],
            'enrollments' => [
                'total_enrollments' => Enrollment::count(),
                'active_enrollments' => Enrollment::where('status', 'active')->count(),
                'unique_students' => Enrollment::distinct('student_id')->count(),
            ],
            'academic' => [
                'average_gpa' => $this->calculateAverageGPA(),
                'attendance_percentage' => $this->calculateAttendancePercentage(),
            ],
            'recent_activity' => [
                'recent_registrations' => User::orderBy('created_at', 'desc')->limit(5)->get(['id', 'full_name', 'email', 'created_at']),
                'recent_approvals' => User::where('approval_status', 'approved')->orderBy('approved_at', 'desc')->limit(5)->get(['id', 'full_name', 'email', 'approved_at']),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Get audit logs with filtering
     */
    public function auditLogs(Request $request): JsonResponse
    {
        $query = AuditLog::with('user:id,full_name,email')->orderBy('created_at', 'desc');

        // Apply filters
        if ($request->has('action')) {
            $query->where('action', 'like', '%' . $request->action . '%');
        }

        if ($request->has('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->has('date_from')) {
            $query->where('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->where('created_at', '<=', $request->date_to);
        }

        if ($request->has('model_type')) {
            $query->where('model_type', 'like', '%' . $request->model_type . '%');
        }

        // Pagination
        $perPage = $request->get('per_page', 20);
        $page = $request->get('page', 1);

        $logs = $query->paginate($perPage, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => $logs->items(),
            'meta' => [
                'current_page' => $logs->currentPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
                'last_page' => $logs->lastPage(),
            ],
        ]);
    }

    /**
     * Get audit log details
     */
    public function auditLogDetails(string $logId): JsonResponse
    {
        $log = AuditLog::with('user:id,full_name,email')->find($logId);

        if (!$log) {
            return response()->json([
                'success' => false,
                'message' => 'Audit log not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $log->id,
                'action' => $log->action,
                'description' => $log->description,
                'user' => $log->user,
                'model_type' => $log->model_type,
                'model_id' => $log->model_id,
                'old_values' => $log->old_values,
                'new_values' => $log->new_values,
                'ip_address' => $log->ip_address,
                'user_agent' => $log->user_agent,
                'url' => $log->url,
                'method' => $log->method,
                'response_status' => $log->response_status,
                'metadata' => $log->metadata,
                'created_at' => $log->created_at,
            ],
        ]);
    }

    /**
     * Get audit log statistics
     */
    public function auditStats(): JsonResponse
    {
        $stats = [
            'total_logs' => AuditLog::count(),
            'actions_by_type' => AuditLog::select('action')
                ->selectRaw('COUNT(*) as count')
                ->groupBy('action')
                ->orderByDesc('count')
                ->get()
                ->mapWithKeys(function ($item) {
                    return [$item->action => $item->count];
                }),
            'recent_activity' => AuditLog::orderBy('created_at', 'desc')->limit(10)->get(['id', 'action', 'description', 'created_at']),
            'top_users' => AuditLog::select('user_id')
                ->selectRaw('COUNT(*) as count')
                ->with('user:id,full_name,email')
                ->groupBy('user_id')
                ->orderByDesc('count')
                ->limit(10)
                ->get(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Calculate average GPA across all students
     */
    protected function calculateAverageGPA(): float
    {
        try {
            $totalGPA = Grade::selectRaw('AVG(gpa) as avg_gpa')->first();
            return round($totalGPA->avg_gpa ?? 0.0, 2);
        } catch (\Exception $e) {
            return 0.0;
        }
    }

    /**
     * Calculate overall attendance percentage
     */
    protected function calculateAttendancePercentage(): float
    {
        try {
            $totalSessions = Attendance::count();
            if ($totalSessions === 0) {
                return 0.0;
            }

            $presentCount = Attendance::where('status', 'present')->count();
            return round(($presentCount / $totalSessions) * 100, 2);
        } catch (\Exception $e) {
            return 0.0;
        }
    }

    /**
     * Get system health metrics
     */
    public function systemHealth(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'database' => [
                    'status' => 'connected',
                    'connection' => config('database.default'),
                ],
                'storage' => [
                    'status' => 'available',
                    'disk_usage' => disk_free_space('/'),
                ],
                'queue' => [
                    'status' => 'running',
                    'pending_jobs' => 0, // You can implement actual queue monitoring
                ],
                'cache' => [
                    'status' => 'available',
                    'driver' => config('cache.default'),
                ],
                'timestamp' => now(),
            ],
        ]);
    }
}