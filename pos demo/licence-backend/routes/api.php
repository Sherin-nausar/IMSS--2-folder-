<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LicenseController;
use App\Http\Controllers\Api\SecurityLogController;
use App\Http\Controllers\Api\CustomerController; // <-- Added
use App\Http\Controllers\Api\SmsController;
use App\Http\Controllers\Api\UserController;
use App\Models\License; // Added


/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and assigned to the "api"
| middleware group.
|--------------------------------------------------------------------------
*/

// Public route for license check from System B
Route::post('/check-license', function (Request $request) {
    // Check token in Authorization header
    $token = $request->header('Authorization');
    if ($token !== 'Bearer ' . env('SYSTEM_B_API_TOKEN')) {
        return response()->json([
            'status' => 'error',
            'message' => 'Unauthorized - Invalid Token'
        ], 401);
    }

    // Validate license key
    $licenseKey = $request->input('license_key');
    if (!$licenseKey) {
        return response()->json([
            'status' => 'error',
            'message' => 'License key is required'
        ], 400);
    }

    $license = License::where('license_key', $licenseKey)
        ->where('status', 'active')
        ->first();

    if ($license) {
        return response()->json([
            'status' => 'success',
            'message' => 'License is valid',
            'data' => [
                'license_key' => $license->license_key,
                'expiry_date' => $license->expiry_date,
                'status' => $license->status
            ]
        ]);
    }

    return response()->json([
        'status' => 'error',
        'message' => 'Invalid or inactive license key'
    ], 403);
});

// Public route for login
Route::post('/login', [AuthController::class, 'login']);

// License validation endpoint for frontend
Route::post('/validate-license', [\App\Http\Controllers\Api\LicenseController::class, 'validateLicense']);

// Port 8001 license verification
Route::post('/verify-license-8001', [\App\Http\Controllers\Api\LicenseController::class, 'verifyLicenseForPort8001']);

Route::middleware(['auth:api'])->group(function () {

    // Authenticated user info
    Route::get('/me', [AuthController::class, 'me']);

    /**
     * License routes (JWT protected)
     */
    Route::get('/licenses', [LicenseController::class, 'index']);
    Route::post('/licenses', [LicenseController::class, 'store']);
    Route::delete('/licenses/{id}', [LicenseController::class, 'destroy']);
    Route::get('/licenses/expiring-soon', [LicenseController::class, 'getExpiringSoon']);
    Route::get('/dashboard/stats', [LicenseController::class, 'dashboardStats']);

    /**
     * Security Logs routes (JWT protected)
     */
    Route::get('/security-logs', [SecurityLogController::class, 'index']);
    Route::post('/security-logs', [SecurityLogController::class, 'store']);
    Route::post('/security-logs/sample', [SecurityLogController::class, 'createSampleLogs']);

    /**
     * Customer routes (JWT protected)
     */
    Route::get('/customers', [CustomerController::class, 'index']); // Get all customers
    Route::post('/customers', [CustomerController::class, 'store']); // Save + send SMS
    Route::get('/customers/{id}', [CustomerController::class, 'show']); // Get single customer
    Route::put('/customers/{id}', [CustomerController::class, 'update']); // Update customer
    Route::patch('/customers/{id}/status', [CustomerController::class, 'updateStatus']); // Update status
    Route::delete('/customers/{id}', [CustomerController::class, 'destroy']); // Delete customer
    Route::post('/customers/import', [CustomerController::class, 'import']); // Import Excel

    Route::post('/send-sms', [SmsController::class, 'sendSms']);

    /**
     * User Management routes (JWT protected)
     */
    Route::get('/users', [UserController::class, 'index']); // Get all users
    Route::post('/users', [UserController::class, 'store']); // Create new user
    Route::get('/users/{user}', [UserController::class, 'show']); // Get single user
    Route::put('/users/{user}', [UserController::class, 'update']); // Update user
    Route::delete('/users/{user}', [UserController::class, 'destroy']); // Delete user
});
