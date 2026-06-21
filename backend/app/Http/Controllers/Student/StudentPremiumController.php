<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\Grade;
use App\Models\Enrollment;
use App\Models\Assignment;
use App\Models\Submission;
use App\Models\Attendance;

class StudentPremiumController extends Controller
{
    /**
     * Calculate GPA for a student
     */
    public function calculateGPA(): JsonResponse
    {
        $student = auth('api')->user()->student;
        
        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student profile not found.',
            ], 404);
        }

        $grades = Grade::where('student_id', $student->id)->get();

        if ($grades->isEmpty()) {
            return response()->json([
                'success' => true,
                'data' => [
                    'gpa' => 0.0,
                    'total_courses' => 0,
                    'total_credits' => 0,
                    'grades' => [],
                    'message' => 'No grades found for this student.',
                ]
            ]);
        }

        $totalCredits = 0;
        $totalGradePoints = 0;
        $gradeBreakdown = [];

        foreach ($grades as $grade) {
            $credits = $grade->course->credits ?? 3; // Default to 3 credits if not specified
            $gradePoints = $grade->gpa * $credits;
            
            $totalCredits += $credits;
            $totalGradePoints += $gradePoints;

            $letterGrade = $this->convertGPAToLetter($grade->gpa);
            $gradeBreakdown[] = [
                'course' => $grade->course->name,
                'course_code' => $grade->course->code,
                'grade' => $grade->grade,
                'gpa' => $grade->gpa,
                'letter_grade' => $letterGrade,
                'credits' => $credits,
                'grade_points' => $gradePoints,
                'semester' => $grade->semester,
                'academic_year' => $grade->academic_year,
            ];
        }

        $cumulativeGPA = $totalCredits > 0 ? round($totalGradePoints / $totalCredits, 2) : 0.0;

        return response()->json([
            'success' => true,
            'data' => [
                'gpa' => $cumulativeGPA,
                'total_courses' => $grades->count(),
                'total_credits' => $totalCredits,
                'total_grade_points' => $totalGradePoints,
                'grades' => $gradeBreakdown,
                'letter_grade' => $this->convertGPAToLetter($cumulativeGPA),
                'academic_standing' => $this->getAcademicStanding($cumulativeGPA),
            ]
        ]);
    }

    /**
     * Generate and download transcript as PDF
     */
    public function downloadTranscript(): \Illuminate\Http\Response
    {
        $student = auth('api')->user()->student;
        
        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student profile not found.',
            ], 404);
        }

        $grades = Grade::where('student_id', $student->id)
            ->with('course', 'teacher.user')
            ->orderBy('academic_year', 'desc')
            ->orderBy('semester', 'desc')
            ->get();

        $gpaData = $this->calculateGPA()->getData(true);

        $transcriptData = [
            'student' => [
                'name' => $student->user->full_name,
                'email' => $student->user->email,
                'student_id' => $student->student_id ?? $student->id,
                'date_of_birth' => $student->user->date_of_birth?->format('F j, Y'),
                'address' => $student->user->address,
                'city' => $student->user->city,
                'country' => $student->user->country,
                'enrollment_date' => $student->enrollment_date?->format('F j, Y'),
            ],
            'grades' => $grades,
            'gpa_data' => $gpaData['data'],
            'generated_date' => now()->format('F j, Y'),
        ];

        $pdf = PDF::loadView('transcripts.student', $transcriptData);
        
        return $pdf->download('transcript_' . $student->user->email . '_' . now()->format('Y_m_d_His') . '.pdf');
    }

    /**
     * Get course progress
     */
    public function courseProgress(): JsonResponse
    {
        $student = auth('api')->user()->student;
        
        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student profile not found.',
            ], 404);
        }

        $enrollments = Enrollment::where('student_id', $student->id)
            ->with('course')
            ->get()
            ->map(function ($enrollment) {
                $assignments = Assignment::where('course_id', $enrollment->course_id)->get();
                $submittedAssignments = Submission::where('student_id', $student->id)
                    ->whereIn('assignment_id', $assignments->pluck('id'))
                    ->count();
                
                $totalAssignments = $assignments->count();
                $progressPercentage = $totalAssignments > 0 
                    ? round(($submittedAssignments / $totalAssignments) * 100, 2) 
                    : 0;

                return [
                    'course_id' => $enrollment->course->id,
                    'course_name' => $enrollment->course->name,
                    'course_code' => $enrollment->course->code,
                    'credits' => $enrollment->course->credits ?? 3,
                    'enrollment_status' => $enrollment->status,
                    'total_assignments' => $totalAssignments,
                    'submitted_assignments' => $submittedAssignments,
                    'progress_percentage' => $progressPercentage,
                    'enrollment_date' => $enrollment->enrollment_date->format('Y-m-d'),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'courses' => $enrollments,
                'overall_progress' => $enrollments->avg('progress_percentage'),
            ]
        ]);
    }

    /**
     * Get assignment deadline reminders
     */
    public function assignmentReminders(): JsonResponse
    {
        $student = auth('api')->user()->student;
        
        if (!$student) {
            return response()->json([
                'success' => false,
                'message' => 'Student profile not found.',
            ], 404);
        }

        $enrolledCourseIds = Enrollment::where('student_id', $student->id)
            ->pluck('course_id');

        $upcomingAssignments = Assignment::whereIn('course_id', $enrolledCourseIds)
            ->where('due_date', '>=', now())
            ->where('due_date', '<=', now()->addDays(7))
            ->with('course')
            ->orderBy('due_date', 'asc')
            ->get()
            ->map(function ($assignment) {
                $isSubmitted = Submission::where('student_id', $student->id)
                    ->where('assignment_id', $assignment->id)
                    ->exists();

                return [
                    'id' => $assignment->id,
                    'title' => $assignment->title,
                    'description' => $assignment->description,
                    'course_name' => $assignment->course->name,
                    'course_code' => $assignment->course->code,
                    'due_date' => $assignment->due_date->format('Y-m-d H:i:s'),
                    'days_until_due' => now()->diffInDays($assignment->due_date, false),
                    'is_submitted' => $isSubmitted,
                    'priority' => $this->getAssignmentPriority($assignment->due_date),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => [
                'upcoming_assignments' => $upcomingAssignments,
                'total_count' => $upcomingAssignments->count(),
            ]
        ]);
    }

    /**
     * Get notification bell data
     */
    public function notifications(): JsonResponse
    {
        $user = auth('api')->user();
        
        $notifications = \App\Models\Notification::where('user_id', $user->id)
            ->unread()
            ->active()
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        $unreadCount = \App\Models\Notification::where('user_id', $user->id)
            ->unread()
            ->active()
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'notifications' => $notifications,
                'unread_count' => $unreadCount,
            ]
        ]);
    }

    /**
     * Mark notification as read
     */
    public function markNotificationRead(string $notificationId): JsonResponse
    {
        $notification = \App\Models\Notification::where('id', $notificationId)
            ->where('user_id', auth('api')->id())
            ->first();

        if (!$notification) {
            return response()->json([
                'success' => false,
                'message' => 'Notification not found.',
            ], 404);
        }

        $notification->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Notification marked as read.',
        ]);
    }

    /**
     * Convert GPA to letter grade
     */
    protected function convertGPAToLetter(float $gpa): string
    {
        if ($gpa >= 4.0) return 'A';
        if ($gpa >= 3.7) return 'A-';
        if ($gpa >= 3.3) return 'B+';
        if ($gpa >= 3.0) return 'B';
        if ($gpa >= 2.7) return 'B-';
        if ($gpa >= 2.3) return 'C+';
        if ($gpa >= 2.0) return 'C';
        if ($gpa >= 1.7) return 'C-';
        if ($gpa >= 1.3) return 'D+';
        if ($gpa >= 1.0) return 'D';
        return 'F';
    }

    /**
     * Get academic standing based on GPA
     */
    protected function getAcademicStanding(float $gpa): string
    {
        if ($gpa >= 3.5) return 'Dean\'s List';
        if ($gpa >= 3.0) return 'Good Standing';
        if ($gpa >= 2.0) return 'Satisfactory';
        if ($gpa >= 1.0) return 'Probation';
        return 'Academic Warning';
    }

    /**
     * Get assignment priority based on due date
     */
    protected function getAssignmentPriority($dueDate): string
    {
        $daysUntilDue = now()->diffInDays($dueDate, false);
        
        if ($daysUntilDue <= 1) return 'critical';
        if ($daysUntilDue <= 3) return 'high';
        if ($daysUntilDue <= 5) return 'medium';
        return 'low';
    }
}