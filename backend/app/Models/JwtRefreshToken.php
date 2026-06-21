<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class JwtRefreshToken extends Model
{
    use HasUuids;

    protected $table = 'jwt_refresh_tokens';
    protected $keyType = 'string';
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = ['user_id','jti','family','is_revoked','expires_at','ip_address','user_agent'];
    protected $casts = ['is_revoked'=>'boolean','expires_at'=>'datetime','created_at'=>'datetime'];

    public function user() { return $this->belongsTo(User::class); }

    public function scopeValid($q) { return $q->where('is_revoked',false)->where('expires_at','>',now()); }
    public function scopeForFamily($q,$family) { return $q->where('family',$family); }

    public function revoke(): void { $this->update(['is_revoked'=>true]); }
    public function isValid(): bool { return !$this->is_revoked && $this->expires_at->isFuture(); }
    public function revokeFamily(): void { if ($this->family) static::where('family',$this->family)->update(['is_revoked'=>true]); }
}
