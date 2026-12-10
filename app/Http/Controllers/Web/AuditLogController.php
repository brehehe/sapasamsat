<?php

declare(strict_types=1);

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController extends Controller
{
    /**
     * Tampilkan riwayat audit log sistem (read-only, ter-masking).
     */
    public function index(Request $request): Response
    {
        /** @var User|null $authUser */
        $authUser = Auth::user();
        if (! $authUser || ! $authUser->hasRole(['super_admin', 'admin_provinsi', 'admin_samsat', 'kepala_samsat', 'supervisor_cso'])) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat jejak audit log.');
        }
        $actionFilter = $request->query('action');
        $resourceFilter = $request->query('resource_type');
        $outcomeFilter = $request->query('outcome');
        $search = $request->query('search');

        $query = AuditLog::query()
            ->with(['actor.employee'])
            ->latest('created_at');

        if ($actionFilter) {
            $query->where('action', $actionFilter);
        }

        if ($resourceFilter) {
            $query->where('resource_type', $resourceFilter);
        }

        if ($outcomeFilter) {
            $query->where('outcome', strtoupper($outcomeFilter));
        }

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('action', 'ilike', "%{$search}%")
                    ->orWhere('resource_type', 'ilike', "%{$search}%")
                    ->orWhereHas('actor', function ($aq) use ($search) {
                        $aq->where('name', 'ilike', "%{$search}%")
                            ->orWhere('login_id', 'ilike', "%{$search}%");
                    });
            });
        }

        $logs = $query->paginate(20)->through(function (AuditLog $log) {
            // Masking IP address: 192.168.1.100 -> 192.168.1.***
            $maskedIp = $log->ip_address ? preg_replace('/\.\d+$/', '.***', $log->ip_address) : '127.0.0.***';

            return [
                'id' => $log->id,
                'actor_name' => $log->actor?->name ?? 'Sistem SAPA',
                'actor_login_id' => $log->actor?->login_id ?? 'SYSTEM',
                'action' => $log->action,
                'resource_type' => $log->resource_type,
                'resource_id' => $log->resource_id,
                'outcome' => strtoupper($log->outcome ?? 'SUCCESS'),
                'masked_diff' => $log->masked_diff,
                'scope_snapshot' => $log->scope_snapshot,
                'ip_address' => $maskedIp,
                'created_at' => $log->created_at->setTimezone('Asia/Jakarta')->isoFormat('D MMMM Y, HH:mm:ss'),
            ];
        });

        $stats = [
            'total_logs' => AuditLog::count(),
            'success_count' => AuditLog::where('outcome', 'SUCCESS')->count(),
            'denied_count' => AuditLog::where('outcome', 'DENIED')->count(),
            'error_count' => AuditLog::where('outcome', 'ERROR')->count(),
        ];

        return Inertia::render('Admin/AuditLogs/Index', [
            'logs' => $logs,
            'stats' => $stats,
            'filters' => [
                'action' => $actionFilter,
                'resource_type' => $resourceFilter,
                'outcome' => $outcomeFilter,
                'search' => $search,
            ],
        ]);
    }
}
