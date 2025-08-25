<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Display a listing of users.
     */
    public function index()
    {
        $users = User::select('id', 'name', 'email', 'role', 'page_permissions', 'created_at')
                    ->orderBy('created_at', 'desc')
                    ->get();
        
        return response()->json([
            'success' => true,
            'data' => $users
        ]);
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'role' => ['required', Rule::in(['admin', 'super_admin', 'manager', 'accountant'])],
            'page_permissions' => 'required|array',
            'page_permissions.customerRegistration' => 'required|array',
            'page_permissions.customerRegistration.add' => 'required|boolean',
            'page_permissions.customerRegistration.edit' => 'required|boolean',
            'page_permissions.customerRegistration.view' => 'required|boolean',
            'page_permissions.customerRegistration.update' => 'required|boolean',
            'page_permissions.customerRegistration.delete' => 'required|boolean',
            'page_permissions.customerDetails' => 'required|array',
            'page_permissions.customerDetails.add' => 'required|boolean',
            'page_permissions.customerDetails.edit' => 'required|boolean',
            'page_permissions.customerDetails.view' => 'required|boolean',
            'page_permissions.customerDetails.update' => 'required|boolean',
            'page_permissions.customerDetails.delete' => 'required|boolean',
            'page_permissions.sms' => 'required|array',
            'page_permissions.sms.add' => 'required|boolean',
            'page_permissions.sms.edit' => 'required|boolean',
            'page_permissions.sms.view' => 'required|boolean',
            'page_permissions.sms.update' => 'required|boolean',
            'page_permissions.sms.delete' => 'required|boolean',
        ]);

        // Generate a default password (you might want to send this via email)
        $defaultPassword = 'password123'; // In production, generate a random password

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($defaultPassword),
            'role' => $validated['role'],
            'page_permissions' => $validated['page_permissions'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User created successfully',
            'data' => $user,
            'default_password' => $defaultPassword // In production, don't return this
        ], 201);
    }

    /**
     * Display the specified user.
     */
    public function show(User $user)
    {
        return response()->json([
            'success' => true,
            'data' => $user->makeHidden(['password'])
        ]);
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users', 'email')->ignore($user->id)],
            'role' => ['required', Rule::in(['admin', 'super_admin', 'manager', 'accountant'])],
            'page_permissions' => 'required|array',
            'page_permissions.customerRegistration' => 'required|array',
            'page_permissions.customerRegistration.add' => 'required|boolean',
            'page_permissions.customerRegistration.edit' => 'required|boolean',
            'page_permissions.customerRegistration.view' => 'required|boolean',
            'page_permissions.customerRegistration.update' => 'required|boolean',
            'page_permissions.customerRegistration.delete' => 'required|boolean',
            'page_permissions.customerDetails' => 'required|array',
            'page_permissions.customerDetails.add' => 'required|boolean',
            'page_permissions.customerDetails.edit' => 'required|boolean',
            'page_permissions.customerDetails.view' => 'required|boolean',
            'page_permissions.customerDetails.update' => 'required|boolean',
            'page_permissions.customerDetails.delete' => 'required|boolean',
            'page_permissions.sms' => 'required|array',
            'page_permissions.sms.add' => 'required|boolean',
            'page_permissions.sms.edit' => 'required|boolean',
            'page_permissions.sms.view' => 'required|boolean',
            'page_permissions.sms.update' => 'required|boolean',
            'page_permissions.sms.delete' => 'required|boolean',
        ]);

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
            'page_permissions' => $validated['page_permissions'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'User updated successfully',
            'data' => $user->fresh()
        ]);
    }

    /**
     * Remove the specified user.
     */
    public function destroy(User $user)
    {
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User deleted successfully'
        ]);
    }
}
