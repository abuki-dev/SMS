<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Models\User;
use App\Models\Enrollment;
use App\Models\Grade;
use App\Models\Attendance;
use App\Models\AuditLog;

class ReportExportController extends Controller
{
    /**
     * Export users report to Excel
     */
    public function exportUsersExcel(Request $request): JsonResponse|\Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $users = User::with(['roles', 'student', 'teacher'])
            ->when($request->role, function ($query, $role) {
                return $query->whereHas('roles', fn ($q) => $q->where('name', $role));
            })
            ->when($request->status, function ($query, $status) {
                if ($status === 'approved') {
                    return $query->where('approval_status', 'approved');
                } elseif ($status === 'pending') {
                    return $query->where('approval_status', 'pending');
                } elseif ($status === 'rejected') {
                    return $query->where('approval_status', 'rejected');
                }
            })
            ->get();

        $exportData = $users->map(function ($user) {
            return [
                'ID' => $user->id,
                'Name' => $user->full_name,
                'Email' => $user->email,
                'Phone' => $user->phone ?? 'N/A',
                'Role' => $user->getPrimaryRole(),
                'Status' => ucfirst($user->approval_status),
                'Active' => $user->is_active ? 'Yes' : 'No',
                'Email Verified' => $user->isVerified() ? 'Yes' : 'No',
                'Registration Date' => $user->created_at->format('Y-m-d'),
                'City' => $user->city ?? 'N/A',
                'Country' => $user->country ?? 'N/A',
            ];
        });

        $filename = 'users_report_' . now()->format('Y_m_d_His') . '.xlsx';

        return Excel::download(
            new class($exportData) implements \Maatwebsite\Excel\Concerns\FromCollection, \Maatwebsite\Excel\Concerns\WithHeadings {
                protected $data;

                public function __construct($data)
                {
                    $this->data = $data;
                }

                public function collection()
                {
                    return collect($this->data);
                }

                public function headings(): array
                {
                    return array_keys($this->data[0] ?? []);
                }
            },
            $filename
        );
    }

    /**
     * Export users report to PDF
     */
    public function exportUsersPdf(Request $request): \Illuminate\Http\Response
    {
        $users = User::with(['roles', 'student', 'teacher'])
            ->when($request->role, function ($query, $role) {
                return $query->whereHas('roles', fn ($q) => $q->where('name', $role));
            })
            ->when($request->status, function ($query, $status) {
                if ($status === 'approved') {
                    return $query->where('approval_status', 'approved');
                } elseif ($status === 'pending') {
                    return $query->where('approval_status', 'pending');
                } elseif ($status === 'rejected') {
                    return $query->where('approval_status', 'rejected');
                }
            })
            ->get();

        $pdf = PDF::loadView('reports.users', compact('users'));
        
        return $pdf->download('users_report_' . now()->format('Y_m_d_His') . '.pdf');
    }

    /**
     * Export enrollments report to Excel
     */
    public function exportEnrollmentsExcel(): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $enrollments = Enrollment::with(['student.user', 'course', 'teacher.user'])
            ->get()
            ->map(function ($enrollment) {
                return [
                    'ID' => $enrollment->id,
                    'Student Name' => $enrollment->student->user->full_name,
                    'Student Email' => $enrollment->student->user->email,
                    'Course Name' => $enrollment->course->name,
                    'Course Code' => $enrollment->course->code,
                    'Teacher Name' => $enrollment->teacher->user->full_name,
                    'Enrollment Date' => $enrollment->enrollment_date->format('Y-m-d'),
                    'Status' => ucfirst($enrollment->status),
                ];
            });

        $filename = 'enrollments_report_' . now()->format('Y_m_d_His') . '.xlsx';

        return Excel::download(
            new class($enrollments) implements \Maatwebsite\Excel\Concerns\FromCollection, \Maatwebsite\Excel\Concerns\WithHeadings {
                protected $data;

                public function __construct($data)
                {
                    $this->data = $data;
                }

                public function collection()
                {
                    return collect($this->data);
                }

                public function headings(): array
                {
                    return array_keys($this->data[0] ?? []);
                }
            },
            $filename
        );
    }

    /**
     * Export grades report to Excel
     */
    public function exportGradesExcel(): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $grades = Grade::with(['student.user', 'course', 'teacher.user'])
            ->get()
            ->map(function ($grade) {
                return [
                    'ID' => $grade->id,
                    'Student Name' => $grade->student->user->full_name,
                    'Student Email' => $grade->student->user->email,
                    'Course Name' => $grade->course->name,
                    'Course Code' => $grade->course->code,
                    'Teacher Name' => $grade->teacher->user->full_name,
                    'Grade' => $grade->grade,
                    'GPA' => $grade->gpa,
                    'Grade Date' => $grade->grade_date->format('Y-m-d'),
                    'Semester' => $grade->semester,
                    'Academic Year' => $grade->academic_year,
                ];
            });

        $filename = 'grades_report_' . now()->format('Y_m_d_His') . '.xlsx';

        return Excel::download(
            new class($grades) implements \Maatwebsite\Excel\Concerns\FromCollection, \Maatwebsite\Excel\Concerns\WithHeadings {
                protected $data;

                public function __construct($data)
                {
                    $this->data = $data;
                }

                public function collection()
                {
                    return collect($this->data);
                }

                public function headings(): array
                {
                    return array_keys($this->data[0] ?? []);
                }
            },
            $filename
        );
    }

    /**
     * Export attendance report to Excel
     */
    public function exportAttendanceExcel(): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $attendance = Attendance::with(['student.user', 'course', 'teacher.user'])
            ->get()
            ->map(function ($record) {
                return [
                    'ID' => $record->id,
                    'Student Name' => $record->student->user->full_name,
                    'Student Email' => $record->student->user->email,
                    'Course Name' => $record->course->name,
                    'Course Code' => $record->course->code,
                    'Teacher Name' => $record->teacher->user->full_name,
                    'Date' => $record->date->format('Y-m-d'),
                    'Status' => ucfirst($record->status),
                    'Remarks' => $record->remarks ?? 'N/A',
                ];
            });

        $filename = 'attendance_report_' . now()->format('Y_m_d_His') . '.xlsx';

        return Excel::download(
            new class($attendance) implements \Maatwebsite\Excel\Concerns\FromCollection, \Maatwebsite\Excel\Concerns\WithHeadings {
                protected $data;

                public function __construct($data)
                {
                    $this->data = $data;
                }

                public function collection()
                {
                    return collect($this->data);
                }

                public function headings(): array
                {
                    return array_keys($this->data[0] ?? []);
                }
            },
            $filename
        );
    }

    /**
     * Export audit logs to Excel
     */
    public function exportAuditLogsExcel(Request $request): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $logs = AuditLog::with('user')
            ->when($request->date_from, function ($query, $date) {
                return $query->where('created_at', '>=', $date);
            })
            ->when($request->date_to, function ($query, $date) {
                return $query->where('created_at', '<=', $date);
            })
            ->when($request->action, function ($query, $action) {
                return $query->where('action', 'like', '%' . $action . '%');
            })
            ->get()
            ->map(function ($log) {
                return [
                    'ID' => $log->id,
                    'Action' => $log->action,
                    'Description' => $log->description,
                    'User' => $log->user?->full_name ?? 'System',
                    'User Email' => $log->user?->email ?? 'N/A',
                    'Model Type' => $log->model_type ?? 'N/A',
                    'Model ID' => $log->model_id ?? 'N/A',
                    'IP Address' => $log->ip_address,
                    'URL' => $log->url,
                    'Method' => $log->method,
                    'Timestamp' => $log->created_at->format('Y-m-d H:i:s'),
                ];
            });

        $filename = 'audit_logs_' . now()->format('Y_m_d_His') . '.xlsx';

        return Excel::download(
            new class($logs) implements \Maatwebsite\Excel\Concerns\FromCollection, \Maatwebsite\Excel\Concerns\WithHeadings {
                protected $data;

                public function __construct($data)
                {
                    $this->data = $data;
                }

                public function collection()
                {
                    return collect($this->data);
                }

                public function headings(): array
                {
                    return array_keys($this->data[0] ?? []);
                }
            },
            $filename
        );
    }

    /**
     * Export dashboard summary to PDF
     */
    public function exportDashboardPdf(): \Illuminate\Http\Response
    {
        $stats = [
            'users' => [
                'total_students' => User::role('student')->approved()->count(),
                'total_teachers' => User::role('teacher')->approved()->count(),
                'total_admins' => User::role('admin')->count(),
                'pending_requests' => User::pending()->count(),
            ],
            'enrollments' => [
                'total_enrollments' => Enrollment::count(),
                'active_enrollments' => Enrollment::where('status', 'active')->count(),
            ],
            'academic' => [
                'average_gpa' => $this->calculateAverageGPA(),
                'attendance_percentage' => $this->calculateAttendancePercentage(),
            ],
        ];

        $pdf = PDF::loadView('reports.dashboard', compact('stats'));
        
        return $pdf->download('dashboard_summary_' . now()->format('Y_m_d_His') . '.pdf');
    }

    /**
     * Calculate average GPA
     */
    protected function calculateAverageGPA(): float
    {
        try {
            $totalGPA = Grade::selectRaw('AVG(gpa) as avg_gpa')->first();
            return round($totalGPA->avg_gpa ?? 0.0, 2);
        } catch (\Exception $e) {
            return 0.0;
        }
    }

    /**
     * Calculate attendance percentage
     */
    protected function calculateAttendancePercentage(): float
    {
        try {
            $totalSessions = Attendance::count();
            if ($totalSessions === 0) {
                return 0.0;
            }

            $presentCount = Attendance::where('status', 'present')->count();
            return round(($presentCount / $totalSessions) * 100, 2);
        } catch (\Exception $e) {
            return 0.0;
        }
    }
}