<?php

namespace App\Policies;

use App\Models\Announcement;
use App\Models\User;

class AnnouncementPolicy
{
    public function viewAny(User $user): bool
    {
        return true; // All authenticated users can list announcements
    }

    public function view(User $user, Announcement $announcement): bool
    {
        // Admins and teachers can view all announcements
        if ($user->hasAnyRole(['admin', 'teacher'])) {
            return true;
        }

        // Students can only view published, active announcements
        if ($user->hasRole('student')) {
            if (!$announcement->isActive()) {
                return false;
            }

            // Check audience
            if ($announcement->audience === 'all' || $announcement->audience === 'students') {
                return true;
            }

            // If course-specific, check if student is enrolled
            if ($announcement->audience === 'course' && $announcement->course_id) {
                return $user->student?->enrollments()
                    ->where('course_id', $announcement->course_id)
                    ->where('status', 'enrolled')
                    ->exists();
            }
        }

        return false;
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function update(User $user, Announcement $announcement): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            return $announcement->author_id === $user->id;
        }

        return false;
    }

    public function delete(User $user, Announcement $announcement): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            return $announcement->author_id === $user->id;
        }

        return false;
    }

    public function publish(User $user, Announcement $announcement): bool
    {
        return $user->hasAnyRole(['admin', 'teacher']);
    }

    public function pin(User $user, Announcement $announcement): bool
    {
        return $user->hasRole('admin');
    }
}
