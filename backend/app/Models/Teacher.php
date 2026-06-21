<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Teacher extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'user_id','department_id','employee_id','designation','qualification',
        'specialization','joining_date','leaving_date','employment_type','is_active','metadata',
    ];
    protected $casts = ['is_active'=>'boolean','joining_date'=>'date','leaving_date'=>'date','metadata'=>'array'];

    public function user() { return $this->belongsTo(User::class); }
    public function department() { return $this->belongsTo(Department::class); }
    public function courses() { return $this->belongsToMany(Course::class,'course_teacher')->withPivot(['role','academic_year','semester'])->withTimestamps(); }
    public function lessons() { return $this->hasMany(Lesson::class); }
    public function assignments() { return $this->hasMany(Assignment::class); }
    public function attendanceSessions() { return $this->hasMany(AttendanceSession::class); }
    public function grades() { return $this->hasMany(Grade::class,'graded_by'); }
    public function timetables() { return $this->hasMany(Timetable::class); }

    public function scopeActive($q) { return $q->where('is_active', true); }
    public function getFullNameAttribute(): string { return $this->user?->full_name ?? ''; }
    public function getEmailAttribute(): string { return $this->user?->email ?? ''; }
}
