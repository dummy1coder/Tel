<?php

namespace App\Http\Controllers;

use App\Models\AdminAuditLog;
use Illuminate\Http\Request;

class AdminAuditLogController extends Controller
{
    public function index()
{
    return AdminAuditLog::with('admin:id,full_name')
        ->latest()
        ->get()
        ->map(function ($log) {
            return [
                'id' => $log->id,
                'admin' => $log->admin?->full_name ?? 'System',
                'action' => $log->action,
                'target_type' => $log->target_type,
                'target_id' => $log->target_id,
                'changes' => $log->changes,
                'ip_address' => $log->ip_address,
                'device_info' => $log->device_info,
                'created_at' => $log->created_at->format('Y-m-d H:i:s'),
            ];
        });
}

}
