<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Submission extends Model
{
    use HasFactory, HasUuids;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['assignment_id','student_id','content','attachments','submitted_at','is_late','status','score','feedback','graded_by','graded_at','attempt_number','metadata'];
    protected $casts = ['submitted_at'=>'datetime','graded_at'=>'datetime','is_late'=>'boolean','score'=>'decimal:2','attachments'=>'array','metadata'=>'array'];

    public function assignment() { return $this->belongsTo(Assignment::class); }
    public function student() { return $this->belongsTo(Student::class); }
    public function gradedBy() { return $this->belongsTo(Teacher::class,'graded_by'); }

    public function scopePending($q) { return $q->where('status','submitted'); }
    public function scopeGraded($q) { return $q->where('status','graded'); }

    public function grade(float $score, ?string $feedback, ?Teacher $teacher): void
    {
        $this->update(['score'=>$score,'feedback'=>$feedback,'graded_by'=>$teacher?->id,'graded_at'=>now(),'status'=>'graded']);
    }
}
