<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Enrollment extends Model
{
    use HasFactory, HasUuids;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'student_id','course_id','academic_year','semester','status',
        'enrolled_at','dropped_at','drop_reason','enrolled_by','metadata',
    ];
    protected $casts = ['enrolled_at'=>'date','dropped_at'=>'date','metadata'=>'array'];

    public function student() { return $this->belongsTo(Student::class); }
    public function course() { return $this->belongsTo(Course::class); }
    public function enrolledBy() { return $this->belongsTo(User::class,'enrolled_by'); }
    public function grade() { return $this->hasOne(Grade::class); }

    public function scopeActive($q) { return $q->where('status','enrolled'); }
    public function scopeByAcademicYear($q, $y) { return $q->where('academic_year',$y); }

    public function drop(string $reason = null): void
    {
        $this->update(['status'=>'dropped','dropped_at'=>now(),'drop_reason'=>$reason]);
    }
}
