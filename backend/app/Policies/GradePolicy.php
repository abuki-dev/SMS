<?php

namespace App\Policies;

use App\Models\Grade;
use App\Models\User;

class GradePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher', 'student']);
    }

    public function view(User $user, Grade $grade): bool
    {
        if ($user->hasRole('admin')) return true;
        if ($user->hasRole('teacher')) {
            return $grade->gradedBy?->user_id === $user->id
                || $grade->course->teachers()->where('user_id', $user->id)->exists();
        }
        if ($user->hasRole('student')) {
            return $grade->student?->user_id === $user->id && $grade->is_published;
        }
        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function update(User $user, Grade $grade): bool
    {
        if ($user->hasRole('admin')) return true;
        if ($user->hasRole('teacher')) {
            return $grade->course->teachers()->where('user_id', $user->id)->exists();
        }
        return false;
    }

    public function publish(User $user, Grade $grade): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function delete(User $user, Grade $grade): bool
    {
        return $user->hasRole('admin');
    }
}
