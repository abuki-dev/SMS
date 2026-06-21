<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Policies are auto-discovered by Laravel 11
        // The following models have policies configured:
        // - App\Models\Announcement -> App\Policies\AnnouncementPolicy
        // - App\Models\Assignment -> App\Policies\AssignmentPolicy
        // - App\Models\Attendance -> App\Policies\AttendancePolicy
        // - App\Models\Course -> App\Policies\CoursePolicy
        // - App\Models\Department -> App\Policies\DepartmentPolicy
        // - App\Models\Grade -> App\Policies\GradePolicy
        // - App\Models\Lesson -> App\Policies\LessonPolicy
        // - App\Models\Submission -> App\Policies\SubmissionPolicy
        // - App\Models\Timetable -> App\Policies\TimetablePolicy
    }
}
