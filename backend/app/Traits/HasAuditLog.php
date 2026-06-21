<?php

namespace App\Traits;

use App\Models\AuditLog;

trait HasAuditLog
{
    public static function bootHasAuditLog(): void
    {
        static::created(fn($m) => AuditLog::record(
            strtolower(class_basename($m)).'_created', null, $m,
            [], $m->getAuditableAttributes(), 'Created '.class_basename($m)
        ));

        static::updated(function ($m) {
            $new = array_diff_key($m->getDirty(), array_flip($m->getHidden()));
            if (!empty($new)) {
                AuditLog::record(
                    strtolower(class_basename($m)).'_updated', null, $m,
                    array_intersect_key($m->getOriginal(), $new), $new,
                    'Updated '.class_basename($m)
                );
            }
        });

        static::deleted(fn($m) => AuditLog::record(
            strtolower(class_basename($m)).'_deleted', null, $m,
            $m->getAuditableAttributes(), [], 'Deleted '.class_basename($m)
        ));
    }

    protected function getAuditableAttributes(): array
    {
        return array_diff_key($this->getAttributes(), array_flip($this->getHidden()));
    }
}
