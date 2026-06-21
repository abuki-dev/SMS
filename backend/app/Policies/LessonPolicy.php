<?php

namespace App\Policies;

use App\Models\Lesson;
use App\Models\User;

class LessonPolicy
{
    public function viewAny(User $user): bool
    {
        return true; // All authenticated users can list lessons
    }

    public function view(User $user, Lesson $lesson): bool
    {
        // Admins and teachers can view all lessons
        if ($user->hasAnyRole(['admin', 'teacher'])) {
            return true;
        }

        // Students can only view published lessons for their enrolled courses
        if ($user->hasRole('student')) {
            return $lesson->is_published
                && $user->student?->enrollments()
                    ->where('course_id', $lesson->course_id)
                    ->where('status', 'enrolled')
                    ->exists();
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function update(User $user, Lesson $lesson): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            // Teachers can update lessons for courses they teach
            return $lesson->course->teachers()
                ->where('user_id', $user->id)
                ->exists();
        }

        return false;
    }

    public function delete(User $user, Lesson $lesson): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            return $lesson->course->teachers()
                ->where('user_id', $user->id)
                ->exists();
        }

        return false;
    }

    public function publish(User $user, Lesson $lesson): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            return $lesson->course->teachers()
                ->where('user_id', $user->id)
                ->exists();
        }

        return false;
    }

    public function reorder(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }
}
