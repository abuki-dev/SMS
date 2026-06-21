<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'user_id','department_id','student_id','level','semester','academic_year',
        'admission_type','admission_date','graduation_date','status',
        'guardian_name','guardian_phone','guardian_email','guardian_relationship',
        'cgpa','total_credits_earned','metadata',
    ];
    protected $casts = ['admission_date'=>'date','graduation_date'=>'date','cgpa'=>'decimal:2','metadata'=>'array'];

    public function user() { return $this->belongsTo(User::class); }
    public function department() { return $this->belongsTo(Department::class); }
    public function enrollments() { return $this->hasMany(Enrollment::class); }
    public function activeEnrollments() { return $this->hasMany(Enrollment::class)->where('status','enrolled'); }
    public function courses() { return $this->belongsToMany(Course::class,'enrollments')->withPivot(['status','academic_year','semester','enrolled_at'])->withTimestamps(); }
    public function grades() { return $this->hasMany(Grade::class); }
    public function publishedGrades() { return $this->hasMany(Grade::class)->where('is_published',true); }
    public function attendanceRecords() { return $this->hasMany(Attendance::class); }
    public function submissions() { return $this->hasMany(Submission::class); }

    public function scopeActive($q) { return $q->where('status','active'); }
    public function scopeByLevel($q, $level) { return $q->where('level',$level); }
    public function scopeByDepartment($q, $deptId) { return $q->where('department_id',$deptId); }

    public function getFullNameAttribute(): string { return $this->user?->full_name ?? ''; }
    public function getEmailAttribute(): string { return $this->user?->email ?? ''; }

    public function recalculateCgpa(): void
    {
        $grades = $this->publishedGrades()->whereNotNull('grade_points')->get();
        if ($grades->isEmpty()) { $this->update(['cgpa'=>0.00,'total_credits_earned'=>0]); return; }
        $totalQP      = $grades->sum(fn($g) => $g->grade_points * $g->credit_hours);
        $totalCredits = $grades->sum('credit_hours');
        $this->update(['cgpa' => $totalCredits > 0 ? round($totalQP/$totalCredits,2) : 0.00, 'total_credits_earned' => $totalCredits]);
    }
}
