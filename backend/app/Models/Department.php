<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Department extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['name','code','description','head_of_department_id','is_active','metadata'];
    protected $casts = ['is_active' => 'boolean', 'metadata' => 'array'];

    public function headOfDepartment() { return $this->belongsTo(Teacher::class, 'head_of_department_id'); }
    public function teachers() { return $this->hasMany(Teacher::class); }
    public function students() { return $this->hasMany(Student::class); }
    public function courses() { return $this->hasMany(Course::class); }

    public function scopeActive($q) { return $q->where('is_active', true); }
}
