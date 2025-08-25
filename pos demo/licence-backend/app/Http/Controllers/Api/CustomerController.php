<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\Request;
use Twilio\Rest\Client;
use Maatwebsite\Excel\Facades\Excel;
use App\Imports\CustomerImport;

class CustomerController extends Controller
{
    // Get all customers
    public function index()
    {
        $customers = Customer::all();
        return response()->json($customers);
    }

    // Store single customer and send SMS
    public function store(Request $request)
    {
        $validated = $request->validate([
            'shopName' => 'required|string',
            'ownerName' => 'required|string',
            'phone' => 'required|string',
            'domain' => 'required|string',
            'licenseKey' => 'nullable|string',
            'activatedDate' => 'required|date',
            'expiredDate' => 'required|date',
            'remainingDays' => 'required|integer',
            'maxUsers' => 'required|integer',
            'status' => 'required|string',
        ]);

        $customer = Customer::create([
            'shop_name' => $validated['shopName'],
            'owner_name' => $validated['ownerName'],
            'phone' => $validated['phone'],
            'domain' => $validated['domain'],
            'license_key' => $validated['licenseKey'],
            'activated_date' => $validated['activatedDate'],
            'expired_date' => $validated['expiredDate'],
            'remaining_days' => $validated['remainingDays'],
            'max_users' => $validated['maxUsers'],
            'status' => $validated['status'],
        ]);

        // Send SMS via Twilio
        try {
            $twilio = new Client(env('TWILIO_SID'), env('TWILIO_AUTH_TOKEN'));
            $twilio->messages->create(
                $customer->phone,
                [
                    "from" => env('TWILIO_FROM'),
                    "body" => "Hello {$customer->owner_name}, your license key is {$customer->license_key}."
                ]
            );
        } catch (\Exception $e) {
            return response()->json(['message' => 'Customer saved but SMS failed: '.$e->getMessage()], 201);
        }

        return response()->json(['message' => 'Customer saved & SMS sent successfully'], 201);
    }

    // Import Excel
    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls'
        ]);

        Excel::import(new CustomerImport, $request->file('file'));

        return response()->json(['message' => 'Customers imported successfully'], 200);
    }

    // Update customer status (activate/deactivate)
    public function updateStatus(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:Active,Deactive,Expired'
        ]);

        $customer = Customer::findOrFail($id);
        $customer->status = $validated['status'];
        $customer->save();

        return response()->json([
            'message' => 'Customer status updated successfully',
            'customer' => $customer
        ]);
    }

    // Update customer details
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'shopName' => 'sometimes|string',
            'ownerName' => 'sometimes|string',
            'phone' => 'sometimes|string',
            'domain' => 'sometimes|string',
            'licenseKey' => 'sometimes|string',
            'activatedDate' => 'sometimes|date',
            'expiredDate' => 'sometimes|date',
            'remainingDays' => 'sometimes|integer',
            'maxUsers' => 'sometimes|integer',
            'status' => 'sometimes|string',
        ]);

        $customer = Customer::findOrFail($id);
        
        // Map frontend field names to database column names
        $updateData = [];
        if (isset($validated['shopName'])) $updateData['shop_name'] = $validated['shopName'];
        if (isset($validated['ownerName'])) $updateData['owner_name'] = $validated['ownerName'];
        if (isset($validated['phone'])) $updateData['phone'] = $validated['phone'];
        if (isset($validated['domain'])) $updateData['domain'] = $validated['domain'];
        if (isset($validated['licenseKey'])) $updateData['license_key'] = $validated['licenseKey'];
        if (isset($validated['activatedDate'])) $updateData['activated_date'] = $validated['activatedDate'];
        if (isset($validated['expiredDate'])) $updateData['expired_date'] = $validated['expiredDate'];
        if (isset($validated['remainingDays'])) $updateData['remaining_days'] = $validated['remainingDays'];
        if (isset($validated['maxUsers'])) $updateData['max_users'] = $validated['maxUsers'];
        if (isset($validated['status'])) $updateData['status'] = $validated['status'];

        $customer->update($updateData);

        return response()->json([
            'message' => 'Customer updated successfully',
            'customer' => $customer
        ]);
    }

    // Get single customer
    public function show($id)
    {
        $customer = Customer::findOrFail($id);
        return response()->json($customer);
    }

    // Delete customer
    public function destroy($id)
    {
        $customer = Customer::findOrFail($id);
        $customerName = $customer->shop_name;
        $customer->delete();

        return response()->json([
            'message' => "Customer '{$customerName}' deleted successfully"
        ]);
    }
}
