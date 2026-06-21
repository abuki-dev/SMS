<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Announcement extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['author_id','course_id','title','body','audience','priority','published_at','expires_at','send_email','is_pinned','attachments','metadata'];
    protected $casts = ['published_at'=>'datetime','expires_at'=>'datetime','send_email'=>'boolean','is_pinned'=>'boolean','attachments'=>'array','metadata'=>'array'];

    public function author() { return $this->belongsTo(User::class,'author_id'); }
    public function course() { return $this->belongsTo(Course::class); }

    public function scopePublished($q) { return $q->whereNotNull('published_at')->where('published_at','<=',now()); }
    public function scopeActive($q) { return $q->published()->where(fn($q) => $q->whereNull('expires_at')->orWhere('expires_at','>',now())); }
    public function scopePinned($q) { return $q->where('is_pinned',true); }
    public function scopeForAudience($q,$audience) { return $q->where(fn($q) => $q->where('audience','all')->orWhere('audience',$audience)); }
    public function scopeForCourse($q,$courseId) { return $q->where(fn($q) => $q->where('audience','all')->orWhere('audience','students')->orWhere(fn($q2) => $q2->where('audience','course')->where('course_id',$courseId))); }

    public function isActive(): bool { return $this->published_at && !$this->published_at->isFuture() && (!$this->expires_at || $this->expires_at->isFuture()); }
}
