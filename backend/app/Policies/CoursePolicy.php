<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    public function viewAny(User $user): bool
    {
        return true; // All authenticated users can list courses
    }

    public function view(User $user, Course $course): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function update(User $user, Course $course): bool
    {
        if ($user->hasRole('admin')) return true;
        if ($user->hasRole('teacher')) {
            return $course->teachers()->where('user_id', $user->id)->exists();
        }
        return false;
    }

    public function delete(User $user, Course $course): bool
    {
        return $user->hasRole('admin');
    }

    public function manageEnrollments(User $user, Course $course): bool
    {
        return $user->hasRole('admin');
    }

    public function assignTeacher(User $user, Course $course): bool
    {
        return $user->hasRole('admin');
    }
}
