<?php

namespace App\Policies;

use App\Models\Submission;
use App\Models\User;

class SubmissionPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['admin', 'teacher', 'student']);
    }

    public function view(User $user, Submission $submission): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            // Teachers can view submissions for assignments in their courses
            return $submission->assignment->course
                ->teachers()
                ->where('user_id', $user->id)
                ->exists();
        }

        if ($user->hasRole('student')) {
            // Students can only view their own submissions
            return $submission->student?->user_id === $user->id;
        }

        return false;
    }

    public function create(User $user): bool
    {
        // Only students can create submissions (submit assignments)
        return $user->hasRole('student');
    }

    public function update(User $user, Submission $submission): bool
    {
        // Students can update only their own ungraded submissions
        if ($user->hasRole('student')) {
            return $submission->student?->user_id === $user->id
                && $submission->status !== 'graded';
        }

        return false;
    }

    public function delete(User $user, Submission $submission): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        // Students can delete only their own ungraded submissions
        if ($user->hasRole('student')) {
            return $submission->student?->user_id === $user->id
                && $submission->status !== 'graded';
        }

        return false;
    }

    public function grade(User $user, Submission $submission): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('teacher')) {
            // Teachers can grade submissions for their courses
            return $submission->assignment->course
                ->teachers()
                ->where('user_id', $user->id)
                ->exists();
        }

        return false;
    }

    public function resubmit(User $user, Submission $submission): bool
    {
        // Students can resubmit if the assignment allows it
        if ($user->hasRole('student')) {
            return $submission->student?->user_id === $user->id
                && $submission->assignment->allow_resubmission;
        }

        return false;
    }
}
