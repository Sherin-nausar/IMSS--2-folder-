<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\License;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class LicenseController extends Controller
{
    /**
     * Get all licenses for dashboard
     */
    public function index()
    {
        $licenses = License::all()->map(function ($license) {
            return [
                'id' => $license->id,
                'shopName' => $license->shop_name,
                'ownerName' => $license->owner_name,
                'phone' => $license->phone,
                'domain' => $license->domain,
                'licenseKey' => $license->license_key,
                'activatedDate' => $license->activated_date ? $license->activated_date->format('Y-m-d') : null,
                'expiredDate' => $license->expired_date ? $license->expired_date->format('Y-m-d') : null,
                'remainingDays' => $license->remaining_days,
                'maxUsers' => $license->max_users,
                'status' => $license->status,
                'email' => $license->email,
            ];
        });

        return response()->json($licenses);
    }

    /**
     * Store a new license
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'shop_name' => 'required|string|max:255',
            'owner_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'domain' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'max_users' => 'nullable|integer|min:1|max:100',
            'expired_date' => 'required|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $license = License::create([
            'shop_name' => $request->shop_name,
            'owner_name' => $request->owner_name,
            'phone' => $request->phone,
            'domain' => $request->domain,
            'email' => $request->email,
            'license_key' => 'LIC-' . strtoupper(Str::random(8)),
            'activated_date' => now(),
            'expired_date' => $request->expired_date,
            'max_users' => $request->max_users ?? 10,
            'status' => 'Active',
        ]);

        return response()->json([
            'message' => 'License created successfully',
            'license' => [
                'id' => $license->id,
                'shopName' => $license->shop_name,
                'ownerName' => $license->owner_name,
                'phone' => $license->phone,
                'domain' => $license->domain,
                'licenseKey' => $license->license_key,
                'activatedDate' => $license->activated_date->format('Y-m-d'),
                'expiredDate' => $license->expired_date->format('Y-m-d'),
                'remainingDays' => $license->remaining_days,
                'maxUsers' => $license->max_users,
                'status' => $license->status,
                'email' => $license->email,
            ],
        ], 201);
    }

    /**
     * Delete a license
     */
    public function destroy($id)
    {
        $license = License::find($id);

        if (!$license) {
            return response()->json(['message' => 'License not found'], 404);
        }

        $license->delete();

        return response()->json(['message' => 'License deleted successfully']);
    }

    /**
     * Validate a license key
     */
    public function validateLicense(Request $request)
    {
        $request->validate([
            'license_key' => 'required|string'
        ]);

        $license = License::where('license_key', $request->license_key)->first();

        if (!$license) {
            return response()->json([
                'valid' => false,
                'message' => 'Invalid license key'
            ], 404);
        }

        if ($license->status === 'Expired' || ($license->expired_date && now()->isAfter($license->expired_date))) {
            return response()->json([
                'valid' => false,
                'message' => 'License has expired'
            ], 403);
        }

        if ($license->status !== 'Active') {
            return response()->json([
                'valid' => false,
                'message' => 'License is not active'
            ], 403);
        }

        return response()->json([
            'valid' => true,
            'license' => [
                'id' => $license->id,
                'shop_name' => $license->shop_name,
                'owner_name' => $license->owner_name,
                'email' => $license->email,
                'expired_date' => $license->expired_date,
                'max_users' => $license->max_users,
                'remaining_days' => $license->remaining_days
            ]
        ]);
    }

    /**
     * Get licenses expiring within 30 days for SMS notifications
     */
    public function getExpiringSoon()
    {
        $expiring = License::where('expired_date', '<=', now()->addDays(30))
            ->where('expired_date', '>', now())
            ->where('status', 'Active')
            ->get()
            ->map(function ($license) {
                return [
                    'id' => $license->id,
                    'shopName' => $license->shop_name,
                    'ownerName' => $license->owner_name,
                    'phone' => $license->phone,
                    'expiryDate' => $license->expired_date ? $license->expired_date->format('Y-m-d') : null,
                    'remainingDays' => $license->expired_date ? 
                        max(0, now()->diffInDays($license->expired_date, false)) : 0,
                    'status' => $license->status,
                    'domain' => $license->domain,
                ];
            });

        return response()->json($expiring);
    }

    /**
     * Get dashboard statistics
     */
    public function dashboardStats()
    {
        $totalLicenses = License::count();
        $activeLicenses = License::where('status', 'Active')->count();
        $expiredLicenses = License::where('status', 'Expired')->count();
        $expiringSoon = License::where('expired_date', '<=', now()->addDays(30))
            ->where('expired_date', '>', now())
            ->count();

        return response()->json([
            'totalLicenses' => $totalLicenses,
            'activeLicenses' => $activeLicenses,
            'expiredLicenses' => $expiredLicenses,
            'expiringSoon' => $expiringSoon,
            'totalReports' => 5,  // placeholder/mock data
            'activeSessions' => 12 // placeholder/mock data
        ]);
    }

    /**
     * Verify license for port 8001
     */
    public function verifyLicenseForPort8001(Request $request)
    {
        $request->validate([
            'license_key' => 'required|string',
            'domain' => 'required|string'
        ]);

        // Find the license
        $license = License::where('license_key', $request->license_key)
                         ->where('domain', $request->domain)
                         ->first();

        if (!$license) {
            return response()->json([
                'valid' => false,
                'message' => 'Invalid license key or domain'
            ], 404);
        }

        // Check if license is active and not expired
        if ($license->status !== 'Active') {
            return response()->json([
                'valid' => false,
                'message' => 'License is not active'
            ], 403);
        }

        if ($license->expired_date && now()->isAfter($license->expired_date)) {
            return response()->json([
                'valid' => false,
                'message' => 'License has expired'
            ], 403);
        }

        // All checks passed
        return response()->json([
            'valid' => true,
            'message' => 'License is valid and active',
            'data' => [
                'license' => [
                    'key' => $license->license_key,
                    'status' => $license->status,
                    'expires' => $license->expired_date,
                    'max_users' => $license->max_users,
                    'shop_name' => $license->shop_name,
                    'owner_name' => $license->owner_name
                ]
            ]
        ]);
    }
}
