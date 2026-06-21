<?php

namespace App\Policies;

use App\Models\Department;
use App\Models\User;

class DepartmentPolicy
{
    public function viewAny(User $user): bool
    {
        return true; // All authenticated users can list departments
    }

    public function view(User $user, Department $department): bool
    {
        return true; // All authenticated users can view department details
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin');
    }

    public function update(User $user, Department $department): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        // Head of department can update their own department
        if ($user->hasRole('teacher')) {
            return $department->head_of_department_id === $user->teacher?->id;
        }

        return false;
    }

    public function delete(User $user, Department $department): bool
    {
        return $user->hasRole('admin');
    }

    public function assignHead(User $user, Department $department): bool
    {
        return $user->hasRole('admin');
    }

    public function activate(User $user, Department $department): bool
    {
        return $user->hasRole('admin');
    }

    public function deactivate(User $user, Department $department): bool
    {
        return $user->hasRole('admin');
    }

    public function viewMembers(User $user, Department $department): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        // Head of department can view their department members
        if ($user->hasRole('teacher')) {
            return $department->head_of_department_id === $user->teacher?->id;
        }

        return false;
    }
}
