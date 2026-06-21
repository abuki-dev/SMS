<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    use HasFactory, HasUuids;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['session_id','student_id','enrollment_id','status','remarks','marked_at','marked_by','metadata'];
    protected $casts = ['marked_at'=>'datetime','metadata'=>'array'];

    public function session() { return $this->belongsTo(AttendanceSession::class,'session_id'); }
    public function student() { return $this->belongsTo(Student::class); }
    public function enrollment() { return $this->belongsTo(Enrollment::class); }
    public function markedBy() { return $this->belongsTo(Teacher::class,'marked_by'); }

    public function scopePresent($q) { return $q->whereIn('status',['present','late']); }
    public function scopeAbsent($q) { return $q->where('status','absent'); }
}
