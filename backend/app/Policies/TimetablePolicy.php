<?php

namespace App\Policies;

use App\Models\Timetable;
use App\Models\User;

class TimetablePolicy
{
    public function viewAny(User $user): bool
    {
        return true; // All authenticated users can view timetables
    }

    public function view(User $user, Timetable $timetable): bool
    {
        // Admins can view all timetables
        if ($user->hasRole('admin')) {
            return true;
        }

        // Teachers can view all timetables (to see their schedule and colleagues')
        if ($user->hasRole('teacher')) {
            return true;
        }

        // Students can view timetables for courses they're enrolled in
        if ($user->hasRole('student')) {
            return $user->student?->enrollments()
                ->where('course_id', $timetable->course_id)
                ->where('status', 'enrolled')
                ->exists();
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin');
    }

    public function update(User $user, Timetable $timetable): bool
    {
        return $user->hasRole('admin');
    }

    public function delete(User $user, Timetable $timetable): bool
    {
        return $user->hasRole('admin');
    }

    public function activate(User $user, Timetable $timetable): bool
    {
        return $user->hasRole('admin');
    }

    public function deactivate(User $user, Timetable $timetable): bool
    {
        return $user->hasRole('admin');
    }

    public function viewPersonalSchedule(User $user): bool
    {
        return $user->hasAnyRole(['teacher', 'student']);
    }
}
