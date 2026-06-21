<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    use HasUuids;

    protected $keyType = 'string';
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = ['user_id','action','model_type','model_id','old_values','new_values','ip_address','user_agent','url','method','response_status','description','metadata','created_at'];
    protected $casts = ['old_values'=>'array','new_values'=>'array','metadata'=>'array','created_at'=>'datetime'];

    public function user() { return $this->belongsTo(User::class); }

    public function scopeForAction($q,$action) { return $q->where('action',$action); }
    public function scopeRecent($q,$days=30) { return $q->where('created_at','>=',now()->subDays($days)); }

    public static function record(string $action, ?User $user=null, ?Model $subject=null, array $oldValues=[], array $newValues=[], string $description=null): self
    {
        return static::create([
            'user_id'    => $user?->id ?? auth('api')->id(),
            'action'     => $action,
            'model_type' => $subject ? get_class($subject) : null,
            'model_id'   => $subject?->getKey(),
            'old_values' => $oldValues ?: null,
            'new_values' => $newValues ?: null,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'url'        => request()->fullUrl(),
            'method'     => request()->method(),
            'description'=> $description,
            'created_at' => now(),
        ]);
    }
}
