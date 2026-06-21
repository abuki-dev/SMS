<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ApproveAccountRequest;
use App\Http\Requests\Admin\RejectAccountRequest;
use App\Http\Requests\Admin\BulkApprovalRequest;
use App\Http\Requests\Admin\PendingRequestsFilterRequest;
use App\Services\AccountApprovalService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AccountApprovalController extends Controller
{
    protected AccountApprovalService $approvalService;

    public function __construct(AccountApprovalService $approvalService)
    {
        $this->approvalService = $approvalService;
    }

    /**
     * Get all pending approval requests
     */
    public function index(PendingRequestsFilterRequest $request): JsonResponse
    {
        $filters = $request->validated();
        $pendingRequests = $this->approvalService->getPendingRequests($filters);

        return response()->json([
            'success' => true,
            'data' => $pendingRequests,
            'meta' => [
                'total_count' => count($pendingRequests),
                'filters_applied' => $filters,
            ]
        ]);
    }

    /**
     * Get approval statistics
     */
    public function stats(): JsonResponse
    {
        $stats = $this->approvalService->getApprovalStats();

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Approve a single account
     */
    public function approve(ApproveAccountRequest $request): JsonResponse
    {
        $targetUser = \App\Models\User::findOrFail($request->user_id);
        $adminUser = auth('api')->user();

        $result = $this->approvalService->approveAccount($targetUser, $adminUser);

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    /**
     * Reject a single account
     */
    public function reject(RejectAccountRequest $request): JsonResponse
    {
        $targetUser = \App\Models\User::findOrFail($request->user_id);
        $adminUser = auth('api')->user();

        $result = $this->approvalService->rejectAccount(
            $targetUser,
            $adminUser,
            $request->rejection_reason
        );

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    /**
     * Bulk approve or reject accounts
     */
    public function bulkAction(BulkApprovalRequest $request): JsonResponse
    {
        $adminUser = auth('api')->user();

        if ($request->action === 'approve') {
            $result = $this->approvalService->bulkApprove($request->user_ids, $adminUser);
        } else {
            $result = $this->approvalService->bulkReject(
                $request->user_ids,
                $adminUser,
                $request->rejection_reason
            );
        }

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    /**
     * Get details of a specific pending request
     */
    public function show(string $userId): JsonResponse
    {
        $user = \App\Models\User::with(['roles', 'student', 'teacher'])
            ->where('id', $userId)
            ->where('approval_status', 'pending')
            ->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'Pending user not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'name' => $user->full_name,
                'email' => $user->email,
                'phone' => $user->phone,
                'profile_photo' => $user->avatar_url,
                'date_of_birth' => $user->date_of_birth,
                'gender' => $user->gender,
                'address' => $user->address,
                'city' => $user->city,
                'country' => $user->country,
                'role_requested' => $user->getPrimaryRole(),
                'registration_date' => $user->created_at,
                'email_verified' => $user->isVerified(),
                'additional_info' => [
                    'student_info' => $user->student,
                    'teacher_info' => $user->teacher,
                ],
            ]
        ]);
    }
}