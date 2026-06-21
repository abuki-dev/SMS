<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Lesson extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['course_id','teacher_id','title','content','order','lesson_type','attachments','is_published','published_at','duration_minutes','metadata'];
    protected $casts = ['is_published'=>'boolean','published_at'=>'datetime','attachments'=>'array','metadata'=>'array'];

    public function course() { return $this->belongsTo(Course::class); }
    public function teacher() { return $this->belongsTo(Teacher::class); }

    public function scopePublished($q) { return $q->where('is_published',true); }
    public function scopeOrdered($q) { return $q->orderBy('order'); }

    public function publish(): void { $this->update(['is_published'=>true,'published_at'=>now()]); }
    public function unpublish(): void { $this->update(['is_published'=>false,'published_at'=>null]); }
}
