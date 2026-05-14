<?php

namespace App\Services;

use App\Models\AdminAuditLog;
use Illuminate\Support\Facades\Request;

class AdminAuditService
{
    public static function log(
        int $adminId,
        string $action,
        ?string $targetType = null,
        ?int $targetId = null,
        ?array $changes = null
    ) {
        AdminAuditLog::create([
            'admin_id' => $adminId,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'changes' => $changes,
            'ip_address' => Request::ip(),
            'device_info' => Request::header('User-Agent'),
        ]);
    }
}
