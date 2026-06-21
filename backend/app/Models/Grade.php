<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\HasAuditLog;

class Grade extends Model
{
    use HasFactory, HasUuids, HasAuditLog;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'enrollment_id','student_id','course_id','academic_year','semester',
        'continuous_assessment','exam_score','total_score','letter_grade','grade_points',
        'credit_hours','is_published','is_incomplete','graded_by','graded_at',
        'remarks','score_breakdown','metadata',
    ];
    protected $casts = [
        'continuous_assessment'=>'decimal:2','exam_score'=>'decimal:2',
        'total_score'=>'decimal:2','grade_points'=>'decimal:1',
        'is_published'=>'boolean','is_incomplete'=>'boolean',
        'graded_at'=>'datetime','score_breakdown'=>'array','metadata'=>'array',
    ];

    public function enrollment() { return $this->belongsTo(Enrollment::class); }
    public function student() { return $this->belongsTo(Student::class); }
    public function course() { return $this->belongsTo(Course::class); }
    public function gradedBy() { return $this->belongsTo(Teacher::class,'graded_by'); }

    public function scopePublished($q) { return $q->where('is_published',true); }
    public function scopeByAcademicYear($q,$y) { return $q->where('academic_year',$y); }

    public static function calculateLetterGrade(float $score): string
    {
        return match(true) {
            $score>=90=>'A+',$score>=85=>'A',$score>=80=>'A-',
            $score>=75=>'B+',$score>=70=>'B',$score>=65=>'B-',
            $score>=60=>'C+',$score>=55=>'C',$score>=50=>'C-',
            $score>=45=>'D+',$score>=40=>'D', default=>'F',
        };
    }

    public static function calculateGradePoints(string $letter): float
    {
        return config('sms.gpa.grade_points')[$letter] ?? 0.0;
    }

    public function computeAndSave(float $ca, float $exam): void
    {
        $total  = round(($ca*0.4)+($exam*0.6),2);
        $letter = self::calculateLetterGrade($total);
        $this->update([
            'continuous_assessment'=>$ca,'exam_score'=>$exam,
            'total_score'=>$total,'letter_grade'=>$letter,
            'grade_points'=>self::calculateGradePoints($letter),'graded_at'=>now(),
        ]);
        $this->student->recalculateCgpa();
    }
}
