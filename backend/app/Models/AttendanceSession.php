<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AttendanceSession extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'attendance_sessions';
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['course_id','teacher_id','timetable_id','session_date','start_time','end_time','topic','venue','status','notes','metadata'];
    protected $casts = ['session_date'=>'date','metadata'=>'array'];

    public function course() { return $this->belongsTo(Course::class); }
    public function teacher() { return $this->belongsTo(Teacher::class); }
    public function timetable() { return $this->belongsTo(Timetable::class); }
    public function attendances() { return $this->hasMany(Attendance::class,'session_id'); }

    public function scopeCompleted($q) { return $q->where('status','completed'); }

    public function getPresentCountAttribute(): int { return $this->attendances()->whereIn('status',['present','late'])->count(); }
    public function getAbsentCountAttribute(): int { return $this->attendances()->where('status','absent')->count(); }
    public function getAttendanceRateAttribute(): float
    {
        $total = $this->attendances()->count();
        return $total > 0 ? round(($this->present_count/$total)*100,2) : 0.0;
    }
}
