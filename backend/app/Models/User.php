<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
use Tymon\JWTAuth\Contracts\JWTSubject;
use App\Traits\HasAuditLog;
use Illuminate\Support\Facades\Hash;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, HasUuids, Notifiable, SoftDeletes, HasRoles, HasAuditLog;

    protected $keyType = 'string';
    public $incrementing = false;
    protected $guard_name = 'api';

    protected $fillable = [
        'first_name','last_name','email','phone','password','profile_photo',
        'date_of_birth','gender','address','city','country',
        'email_verified_at','email_verification_token','is_active',
        'failed_login_attempts','locked_until','last_login_at','last_login_ip',
        'two_factor_enabled','two_factor_secret','two_factor_recovery_codes',
        'two_factor_confirmed_at','current_refresh_token_id',
        'refresh_token_expires_at','metadata',
    ];

    protected $hidden = [
        'password','two_factor_secret','two_factor_recovery_codes',
        'email_verification_token','current_refresh_token_id',
    ];

    protected $casts = [
        'email_verified_at'       => 'datetime',
        'locked_until'            => 'datetime',
        'last_login_at'           => 'datetime',
        'two_factor_confirmed_at' => 'datetime',
        'refresh_token_expires_at'=> 'datetime',
        'date_of_birth'           => 'date',
        'is_active'               => 'boolean',
        'two_factor_enabled'      => 'boolean',
        'metadata'                => 'array',
        'password'                => 'hashed',
    ];

    // JWT
    public function getJWTIdentifier(): mixed { return $this->getKey(); }
    public function getJWTCustomClaims(): array
    {
        return ['role' => $this->getPrimaryRole(), 'email' => $this->email];
    }

    // Relationships
    public function student() { return $this->hasOne(Student::class); }
    public function teacher() { return $this->hasOne(Teacher::class); }
    public function announcements() { return $this->hasMany(Announcement::class, 'author_id'); }
    public function auditLogs() { return $this->hasMany(AuditLog::class); }
    public function refreshTokens() { return $this->hasMany(JwtRefreshToken::class); }

    // Accessors
    public function getFullNameAttribute(): string { return "{$this->first_name} {$this->last_name}"; }
    public function getAvatarUrlAttribute(): ?string
    {
        return $this->profile_photo ? asset("storage/{$this->profile_photo}") : null;
    }

    // Scopes
    public function scopeActive($q) { return $q->where('is_active', true); }
    public function scopeVerified($q) { return $q->whereNotNull('email_verified_at'); }
    public function scopeByRole($q, $role) { return $q->whereHas('roles', fn($r) => $r->where('name', $role)); }

    // Helpers
    public function getPrimaryRole(): string { return $this->roles->first()?->name ?? 'student'; }
    public function isAdmin(): bool { return $this->hasRole('admin'); }
    public function isTeacher(): bool { return $this->hasRole('teacher'); }
    public function isStudent(): bool { return $this->hasRole('student'); }
    public function isLocked(): bool { return $this->locked_until && $this->locked_until->isFuture(); }
    public function isVerified(): bool { return $this->email_verified_at !== null; }

    public function incrementFailedAttempts(): void
    {
        $this->increment('failed_login_attempts');
        $max = config('sms.rate_limiting.login_attempts', 5);
        if ($this->failed_login_attempts >= $max) {
            $mins = config('sms.rate_limiting.account_lockout_minutes', 30);
            $this->update(['locked_until' => now()->addMinutes($mins)]);
        }
    }

    public function resetFailedAttempts(): void
    {
        $this->update(['failed_login_attempts' => 0, 'locked_until' => null]);
    }

    public function markEmailVerified(): void
    {
        $this->update(['email_verified_at' => now(), 'email_verification_token' => null]);
    }
}
