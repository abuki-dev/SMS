<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Assignment extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'course_id','teacher_id','title','description','type','max_score','weight',
        'due_date','available_from','allow_late_submission','late_penalty_per_day',
        'attachments','rubric','status','metadata',
    ];
    protected $casts = [
        'due_date'=>'datetime','available_from'=>'datetime',
        'max_score'=>'decimal:2','weight'=>'decimal:2',
        'allow_late_submission'=>'boolean',
        'attachments'=>'array','rubric'=>'array','metadata'=>'array',
    ];

    public function course() { return $this->belongsTo(Course::class); }
    public function teacher() { return $this->belongsTo(Teacher::class); }
    public function submissions() { return $this->hasMany(Submission::class); }
    public function gradedSubmissions() { return $this->hasMany(Submission::class)->where('status','graded'); }

    public function scopePublished($q) { return $q->where('status','published'); }
    public function scopeOpen($q) { return $q->where('status','published')->where(fn($q) => $q->whereNull('due_date')->orWhere('due_date','>',now())); }
    public function scopeUpcoming($q,$days=7) { return $q->published()->whereBetween('due_date',[now(),now()->addDays($days)]); }

    public function isOpen(): bool { return $this->status==='published' && ($this->due_date===null || $this->due_date->isFuture()); }
    public function isLate(?\DateTime $at=null): bool { return $this->due_date && ($at ?? now()) > $this->due_date; }

    public function getSubmissionCountAttribute(): int { return $this->submissions()->count(); }
    public function getGradedCountAttribute(): int { return $this->gradedSubmissions()->count(); }
}
