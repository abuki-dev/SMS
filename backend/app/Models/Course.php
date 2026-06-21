<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Course extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'department_id','title','code','description','credit_hours','level',
        'semester','academic_year','status','course_type','max_enrollment','syllabus','metadata',
    ];
    protected $casts = ['syllabus'=>'array','metadata'=>'array'];

    public function department() { return $this->belongsTo(Department::class); }
    public function teachers() { return $this->belongsToMany(Teacher::class,'course_teacher')->withPivot(['role','academic_year','semester'])->withTimestamps(); }
    public function enrollments() { return $this->hasMany(Enrollment::class); }
    public function activeEnrollments() { return $this->hasMany(Enrollment::class)->where('status','enrolled'); }
    public function students() { return $this->belongsToMany(Student::class,'enrollments')->withPivot(['status','academic_year','semester'])->withTimestamps(); }
    public function lessons() { return $this->hasMany(Lesson::class)->orderBy('order'); }
    public function publishedLessons() { return $this->hasMany(Lesson::class)->where('is_published',true)->orderBy('order'); }
    public function assignments() { return $this->hasMany(Assignment::class); }
    public function grades() { return $this->hasMany(Grade::class); }
    public function attendanceSessions() { return $this->hasMany(AttendanceSession::class); }
    public function timetables() { return $this->hasMany(Timetable::class); }
    public function announcements() { return $this->hasMany(Announcement::class); }

    public function scopeActive($q) { return $q->where('status','active'); }
    public function scopeByDepartment($q, $deptId) { return $q->where('department_id',$deptId); }
    public function scopeByAcademicYear($q, $year) { return $q->where('academic_year',$year); }

    public function getEnrollmentCountAttribute(): int { return $this->activeEnrollments()->count(); }
    public function getAvailableSlotsAttribute(): ?int
    {
        if ($this->max_enrollment === null) return null;
        return max(0, $this->max_enrollment - $this->enrollment_count);
    }
    public function isEnrollmentOpen(): bool
    {
        if ($this->max_enrollment === null) return true;
        return $this->enrollment_count < $this->max_enrollment;
    }
}
