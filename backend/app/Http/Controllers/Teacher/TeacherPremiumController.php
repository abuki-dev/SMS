<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\Grade;
use App\Models\Attendance;
use App\Models\Enrollment;
use App\Models\Course;
use App\Models\Announcement;

class TeacherPremiumController extends Controller
{
    /**
     * Bulk upload grades from CSV
     */
    public function bulkUploadGrades(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,txt',
            'course_id' => 'required|uuid|exists:courses,id',
        ]);

        $teacher = auth('api')->user()->teacher;
        $course = Course::findOrFail($request->course_id);

        // Verify teacher owns this course
        if ($course->teacher_id !== $teacher->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to upload grades for this course.',
            ], 403);
        }

        try {
            $file = $request->file('file');
            $data = array_map('str_getcsv', file($file->getPathname()));
            
            $headers = array_shift($data);
            $uploadedCount = 0;
            $errors = [];

            foreach ($data as $row) {
                if (count($row) < 3) {
                    $errors[] = 'Invalid row format: ' . implode(',', $row);
                    continue;
                }

                $studentEmail = $row[0];
                $grade = $row[1];
                $semester = $row[2] ?? 'Fall';
                $academicYear = $row[3] ?? date('Y');

                // Find student by email
                $student = \App\Models\Student::whereHas('user', function ($q) use ($studentEmail) {
                    $q->where('email', $studentEmail);
                })->first();

                if (!$student) {
                    $errors[] = "Student not found: {$studentEmail}";
                    continue;
                }

                // Check if student is enrolled in course
                $enrollment = Enrollment::where('student_id', $student->id)
                    ->where('course_id', $course->id)
                    ->first();

                if (!$enrollment) {
                    $errors[] = "Student {$studentEmail} is not enrolled in this course";
                    continue;
                }

                // Calculate GPA from grade
                $gpa = $this->calculateGPAFromGrade($grade);

                // Create or update grade
                Grade::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'course_id' => $course->id,
                        'semester' => $semester,
                        'academic_year' => $academicYear,
                    ],
                    [
                        'teacher_id' => $teacher->id,
                        'grade' => $grade,
                        'gpa' => $gpa,
                        'grade_date' => now(),
                    ]
                );

                $uploadedCount++;
            }

            return response()->json([
                'success' => true,
                'message' => "Successfully uploaded {$uploadedCount} grades.",
                'data' => [
                    'uploaded_count' => $uploadedCount,
                    'total_rows' => count($data),
                    'errors' => $errors,
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload grades: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Download gradebook template
     */
    public function downloadGradebookTemplate(): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $templateData = [
            ['student_email', 'grade', 'semester', 'academic_year'],
            ['student1@example.com', 'A', 'Fall', '2024'],
            ['student2@example.com', 'B+', 'Fall', '2024'],
        ];

        $filename = 'gradebook_template.csv';
        $file = fopen('php://temp', 'w');

        foreach ($templateData as $row) {
            fputcsv($file, $row);
        }

        rewind($file);
        $csvContent = stream_get_contents($file);
        fclose($file);

        return response()->streamDownload(function () use ($csvContent) {
            echo $csvContent;
        }, $filename);
    }

    /**
     * Get attendance analytics
     */
    public function attendanceAnalytics(Request $request): JsonResponse
    {
        $request->validate([
            'course_id' => 'required|uuid|exists:courses,id',
            'date_from' => 'sometimes|date',
            'date_to' => 'sometimes|date|after_or_equal:date_from',
        ]);

        $teacher = auth('api')->user()->teacher;
        $course = Course::findOrFail($request->course_id);

        // Verify teacher owns this course
        if ($course->teacher_id !== $teacher->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to view analytics for this course.',
            ], 403);
        }

        $query = Attendance::where('course_id', $course->id)
            ->with('student.user');

        if ($request->has('date_from')) {
            $query->where('date', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->where('date', '<=', $request->date_to);
        }

        $attendanceRecords = $query->get();

        $totalSessions = $attendanceRecords->count();
        $presentCount = $attendanceRecords->where('status', 'present')->count();
        $absentCount = $attendanceRecords->where('status', 'absent')->count();
        $lateCount = $attendanceRecords->where('status', 'late')->count();
        $excusedCount = $attendanceRecords->where('status', 'excused')->count();

        $overallAttendanceRate = $totalSessions > 0 
            ? round(($presentCount / $totalSessions) * 100, 2) 
            : 0;

        $studentBreakdown = $attendanceRecords->groupBy('student_id')
            ->map(function ($records) {
                $student = $records->first()->student;
                $total = $records->count();
                $present = $records->where('status', 'present')->count();
                
                return [
                    'student_id' => $student->id,
                    'student_name' => $student->user->full_name,
                    'student_email' => $student->user->email,
                    'total_sessions' => $total,
                    'present' => $present,
                    'absent' => $records->where('status', 'absent')->count(),
                    'late' => $records->where('status', 'late')->count(),
                    'excused' => $records->where('status', 'excused')->count(),
                    'attendance_rate' => $total > 0 ? round(($present / $total) * 100, 2) : 0,
                ];
            })
            ->sortByDesc('attendance_rate')
            ->values();

        return response()->json([
            'success' => true,
            'data' => [
                'course_name' => $course->name,
                'course_code' => $course->code,
                'overall_stats' => [
                    'total_sessions' => $totalSessions,
                    'present_count' => $presentCount,
                    'absent_count' => $absentCount,
                    'late_count' => $lateCount,
                    'excused_count' => $excusedCount,
                    'attendance_rate' => $overallAttendanceRate,
                ],
                'student_breakdown' => $studentBreakdown,
            ]
        ]);
    }

    /**
     * Download class performance report as PDF
     */
    public function downloadPerformanceReport(Request $request): \Illuminate\Http\Response
    {
        $request->validate([
            'course_id' => 'required|uuid|exists:courses,id',
            'date_from' => 'sometimes|date',
            'date_to' => 'sometimes|date|after_or_equal:date_from',
        ]);

        $teacher = auth('api')->user()->teacher;
        $course = Course::findOrFail($request->course_id);

        // Verify teacher owns this course
        if ($course->teacher_id !== $teacher->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to generate reports for this course.',
            ], 403);
        }

        $attendanceAnalytics = $this->attendanceAnalytics($request)->getData(true);
        $grades = Grade::where('course_id', $course->id)
            ->with('student.user')
            ->get();

        $gradeDistribution = [
            'A' => $grades->where('grade', 'A')->count(),
            'B+' => $grades->where('grade', 'B+')->count(),
            'B' => $grades->where('grade', 'B')->count(),
            'C+' => $grades->where('grade', 'C+')->count(),
            'C' => $grades->where('grade', 'C')->count(),
            'D' => $grades->where('grade', 'D')->count(),
            'F' => $grades->where('grade', 'F')->count(),
        ];

        $averageGPA = $grades->avg('gpa') ?? 0;

        $reportData = [
            'course' => [
                'name' => $course->name,
                'code' => $course->code,
                'credits' => $course->credits ?? 3,
            ],
            'teacher' => [
                'name' => $teacher->user->full_name,
                'email' => $teacher->user->email,
            ],
            'attendance_analytics' => $attendanceAnalytics['data'],
            'grade_distribution' => $gradeDistribution,
            'average_gpa' => round($averageGPA, 2),
            'student_grades' => $grades,
            'report_date' => now()->format('F j, Y'),
            'report_period' => [
                'from' => $request->date_from ?? 'N/A',
                'to' => $request->date_to ?? 'N/A',
            ],
        ];

        $pdf = PDF::loadView('reports.class_performance', $reportData);
        
        return $pdf->download('class_performance_' . $course->code . '_' . now()->format('Y_m_d_His') . '.pdf');
    }

    /**
     * Schedule announcement
     */
    public function scheduleAnnouncement(Request $request): JsonResponse
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'course_id' => 'required|uuid|exists:courses,id',
            'scheduled_for' => 'required|date|after:now',
            'priority' => 'sometimes|in:normal,high,urgent',
        ]);

        $teacher = auth('api')->user()->teacher;
        $course = Course::findOrFail($request->course_id);

        // Verify teacher owns this course
        if ($course->teacher_id !== $teacher->id) {
            return response()->json([
                'success' => false,
                'message' => 'You are not authorized to schedule announcements for this course.',
            ], 403);
        }

        $announcement = Announcement::create([
            'title' => $request->title,
            'content' => $request->content,
            'course_id' => $course->id,
            'author_id' => $teacher->user_id,
            'scheduled_for' => $request->scheduled_for,
            'priority' => $request->priority ?? 'normal',
            'status' => 'scheduled',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Announcement scheduled successfully.',
            'data' => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'scheduled_for' => $announcement->scheduled_for,
                'status' => $announcement->status,
            ]
        ]);
    }

    /**
     * Get scheduled announcements
     */
    public function scheduledAnnouncements(): JsonResponse
    {
        $teacher = auth('api')->user()->teacher;
        
        $announcements = Announcement::where('author_id', $teacher->user_id)
            ->where('status', 'scheduled')
            ->where('scheduled_for', '>=', now())
            ->with('course')
            ->orderBy('scheduled_for', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $announcements,
        ]);
    }

    /**
     * Cancel scheduled announcement
     */
    public function cancelAnnouncement(string $announcementId): JsonResponse
    {
        $teacher = auth('api')->user()->teacher;
        
        $announcement = Announcement::where('id', $announcementId)
            ->where('author_id', $teacher->user_id)
            ->first();

        if (!$announcement) {
            return response()->json([
                'success' => false,
                'message' => 'Announcement not found or you do not have permission.',
            ], 404);
        }

        $announcement->update(['status' => 'cancelled']);

        return response()->json([
            'success' => true,
            'message' => 'Announcement cancelled successfully.',
        ]);
    }

    /**
     * Calculate GPA from letter grade
     */
    protected function calculateGPAFromGrade(string $grade): float
    {
        $gradeMap = [
            'A' => 4.0,
            'A-' => 3.7,
            'B+' => 3.3,
            'B' => 3.0,
            'B-' => 2.7,
            'C+' => 2.3,
            'C' => 2.0,
            'C-' => 1.7,
            'D+' => 1.3,
            'D' => 1.0,
            'F' => 0.0,
        ];

        return $gradeMap[strtoupper($grade)] ?? 0.0;
    }
}