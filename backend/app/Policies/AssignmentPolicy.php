<?php

namespace App\Policies;

use App\Models\Assignment;
use App\Models\User;

class AssignmentPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Assignment $assignment): bool
    {
        if ($user->hasAnyRole(['admin', 'teacher'])) return true;
        // Students can only view published assignments for their enrolled courses
        if ($user->hasRole('student')) {
            return $assignment->status === 'published'
                && $user->student?->enrollments()
                    ->where('course_id', $assignment->course_id)
                    ->where('status', 'enrolled')
                    ->exists();
        }
        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function update(User $user, Assignment $assignment): bool
    {
        if ($user->hasRole('admin')) return true;
        if ($user->hasRole('teacher')) {
            return $assignment->teacher?->user_id === $user->id;
        }
        return false;
    }

    public function delete(User $user, Assignment $assignment): bool
    {
        if ($user->hasRole('admin')) return true;
        return $user->hasRole('teacher') && $assignment->teacher?->user_id === $user->id;
    }

    public function grade(User $user, Assignment $assignment): bool
    {
        if ($user->hasRole('admin')) return true;
        if ($user->hasRole('teacher')) {
            return $assignment->course->teachers()->where('user_id', $user->id)->exists();
        }
        return false;
    }
}
