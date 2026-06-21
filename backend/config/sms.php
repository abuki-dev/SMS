<?php

return [
    'security' => [
        'hsts_enabled'            => env('SECURITY_HSTS_ENABLED', true),
        'hsts_max_age'            => env('SECURITY_HSTS_MAX_AGE', 31536000),
        'content_security_policy' => env('SECURITY_CONTENT_SECURITY_POLICY', "default-src 'self'"),
        'x_frame_options'         => env('SECURITY_X_FRAME_OPTIONS', 'DENY'),
        'argon2id' => ['memory' => 65536, 'time' => 4, 'threads' => 1],
    ],
    'rate_limiting' => [
        'login_attempts'          => env('RATE_LIMIT_LOGIN', 5),
        'api_requests_per_minute' => env('RATE_LIMIT_API', 60),
        'account_lockout_minutes' => env('ACCOUNT_LOCKOUT_MINUTES', 30),
    ],
    'pagination' => ['default_per_page' => 15, 'max_per_page' => 100],
    'gpa' => [
        'scale' => 4.0,
        'grade_points' => [
            'A+'=>4.0,'A'=>4.0,'A-'=>3.7,'B+'=>3.3,'B'=>3.0,'B-'=>2.7,
            'C+'=>2.3,'C'=>2.0,'C-'=>1.7,'D+'=>1.3,'D'=>1.0,'F'=>0.0,
        ],
    ],
    'audit' => [
        'enabled' => true,
        'sensitive_actions' => [
            'login','logout','failed_login','password_reset','role_change',
            'grade_edit','enrollment_change','user_create','user_delete',
            'account_lockout','2fa_enabled','2fa_disabled',
        ],
    ],
    'attendance'  => ['minimum_percentage' => 75],
    'assignment'  => [
        'allowed_file_types' => ['pdf','doc','docx','txt','zip','jpg','png'],
        'max_file_size_mb'   => 10,
    ],
];
