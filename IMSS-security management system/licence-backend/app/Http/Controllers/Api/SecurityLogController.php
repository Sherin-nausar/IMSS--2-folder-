<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SecurityLog;
use App\Models\License;
use Illuminate\Http\Request;

class SecurityLogController extends Controller
{
    /**
     * Get all security logs for reports
     */
    public function index()
    {
        $logs = SecurityLog::with('license')
            ->orderBy('timestamp', 'desc')
            ->get()
            ->map(function ($log) {
                return [
                    'id' => $log->id,
                    'activity' => $log->activity,
                    'user' => $log->user_email,
                    'timestamp' => $log->timestamp->format('Y-m-d H:i'),
                    'status' => $log->status,
                    'badgeClass' => $this->getBadgeClass($log->status),
                    'license_id' => $log->license_id
                ];
            });

        return response()->json($logs);
    }

    /**
     * Store a new security log
     */
    public function store(Request $request)
    {
        $validator = \Validator::make($request->all(), [
            'activity' => 'required|string|max:255',
            'user_email' => 'required|email|max:255',
            'status' => 'required|in:Active,Inactive,Expired',
            'license_id' => 'required|exists:licenses,id'
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $log = SecurityLog::create([
            'activity' => $request->activity,
            'user_email' => $request->user_email,
            'timestamp' => now(),
            'status' => $request->status,
            'license_id' => $request->license_id
        ]);

        return response()->json([
            'message' => 'Security log created successfully',
            'log' => [
                'id' => $log->id,
                'activity' => $log->activity,
                'user' => $log->user_email,
                'timestamp' => $log->timestamp->format('Y-m-d H:i'),
                'status' => $log->status,
                'badgeClass' => $this->getBadgeClass($log->status)
            ]
        ], 201);
    }

    /**
     * Get badge class for status
     */
    private function getBadgeClass($status)
    {
        switch (strtolower($status)) {
            case 'active':
                return 'bg-success';
            case 'inactive':
                return 'bg-info';
            case 'expired':
                return 'bg-danger';
            default:
                return 'bg-secondary';
        }
    }

    /**
     * Create sample logs for testing
     */
    public function createSampleLogs()
    {
        $licenses = License::all();
        
        if ($licenses->isEmpty()) {
            return response()->json(['message' => 'No licenses found. Please create licenses first.'], 400);
        }

        $activities = ['License Check', 'License Renewal', 'License Expired', 'License Activation'];
        $statuses = ['Active', 'Inactive', 'Expired'];

        for ($i = 0; $i < 10; $i++) {
            $license = $licenses->random();
            
            SecurityLog::create([
                'activity' => $activities[array_rand($activities)],
                'user_email' => $license->email,
                'timestamp' => now()->subDays(rand(1, 30)),
                'status' => $statuses[array_rand($statuses)],
                'license_id' => $license->id
            ]);
        }

        return response()->json(['message' => 'Sample security logs created successfully']);
    }
} 