<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ChangeRoleRequest;
use App\Services\RoleManagementService;
use Illuminate\Http\JsonResponse;

class RoleManagementController extends Controller
{
    protected RoleManagementService $roleService;

    public function __construct(RoleManagementService $roleService)
    {
        $this->roleService = $roleService;
    }

    /**
     * Get all users eligible for role changes
     */
    public function index(): JsonResponse
    {
        $users = $this->roleService->getEligibleUsersForRoleChange();

        return response()->json([
            'success' => true,
            'data' => $users,
        ]);
    }

    /**
     * Promote a user to admin role
     */
    public function promote(ChangeRoleRequest $request): JsonResponse
    {
        $targetUser = \App\Models\User::findOrFail($request->user_id);
        $adminUser = auth('api')->user();

        $result = $this->roleService->promoteToAdmin($targetUser, $adminUser);

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    /**
     * Demote an admin from admin role
     */
    public function demote(ChangeRoleRequest $request): JsonResponse
    {
        $targetUser = \App\Models\User::findOrFail($request->user_id);
        $adminUser = auth('api')->user();

        $result = $this->roleService->demoteFromAdmin($targetUser, $adminUser);

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    /**
     * Change user role to any specified role
     */
    public function changeRole(ChangeRoleRequest $request): JsonResponse
    {
        $targetUser = \App\Models\User::findOrFail($request->user_id);
        $adminUser = auth('api')->user();

        $action = $request->role === 'admin' ? 'promoted' : 'demoted';
        $result = $this->roleService->changeRole(
            $targetUser,
            $adminUser,
            $request->role,
            $action
        );

        return response()->json($result, $result['success'] ? 200 : 400);
    }

    /**
     * Get role change history for a specific user
     */
    public function history(string $userId): JsonResponse
    {
        $user = \App\Models\User::findOrFail($userId);
        $history = $this->roleService->getUserRoleHistory($user);

        return response()->json([
            'success' => true,
            'data' => [
                'user_id' => $user->id,
                'user_name' => $user->full_name,
                'user_email' => $user->email,
                'current_role' => $user->getPrimaryRole(),
                'role_changes' => $history,
            ]
        ]);
    }

    /**
     * Get current administrators
     */
    public function administrators(): JsonResponse
    {
        $admins = \App\Models\User::role('admin')
            ->with(['approvedBy', 'roles'])
            ->get()
            ->map(function ($admin) {
                return [
                    'id' => $admin->id,
                    'name' => $admin->full_name,
                    'email' => $admin->email,
                    'is_active' => $admin->is_active,
                    'created_at' => $admin->created_at,
                    'approved_at' => $admin->approved_at,
                    'approved_by' => $admin->approvedBy?->full_name,
                    'last_login' => $admin->last_login_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $admins,
            'meta' => [
                'total_count' => $admins->count(),
            ]
        ]);
    }
}