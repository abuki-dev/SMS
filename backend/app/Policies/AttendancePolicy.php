<?php

namespace App\Policies;

use App\Models\Attendance;
use App\Models\User;

class AttendancePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher', 'student']);
    }

    public function view(User $user, Attendance $attendance): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            // Teachers can view attendance for courses they teach
            return $attendance->session->timetable->course
                ->teachers()
                ->where('user_id', $user->id)
                ->exists();
        }

        if ($user->hasRole('student')) {
            // Students can only view their own attendance
            return $attendance->student?->user_id === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function update(User $user, Attendance $attendance): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            // Teachers can update attendance for their courses
            return $attendance->session->timetable->course
                ->teachers()
                ->where('user_id', $user->id)
                ->exists();
        }

        return false;
    }

    public function delete(User $user, Attendance $attendance): bool
    {
        return $user->hasRole('admin');
    }

    public function mark(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function bulkMark(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }
}
