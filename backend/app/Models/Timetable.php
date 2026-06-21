<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Timetable extends Model
{
    use HasFactory, HasUuids;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['course_id','teacher_id','day_of_week','start_time','end_time','venue','academic_year','semester','is_active','metadata'];
    protected $casts = ['is_active'=>'boolean','metadata'=>'array'];

    public function course() { return $this->belongsTo(Course::class); }
    public function teacher() { return $this->belongsTo(Teacher::class); }
    public function attendanceSessions() { return $this->hasMany(AttendanceSession::class); }

    public function scopeActive($q) { return $q->where('is_active',true); }
    public function scopeForDay($q,$day) { return $q->where('day_of_week',strtolower($day)); }
}
