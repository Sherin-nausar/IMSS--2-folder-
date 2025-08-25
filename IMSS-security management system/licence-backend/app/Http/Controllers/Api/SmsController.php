<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Twilio\Rest\Client;

class SmsController extends Controller
{
    public function sendSms(Request $request)
    {
        $request->validate([
            'phone' => 'required|string',
            'message' => 'required|string',
        ]);

        $sid = env('TWILIO_SID');
        $token = env('TWILIO_AUTH_TOKEN');
        $from = env('TWILIO_PHONE_NUMBER');

        // Check if Twilio credentials are configured
        if (!$sid || !$token || !$from) {
            return response()->json([
                'message' => 'SMS service not configured. Twilio credentials missing in environment.',
                'phone' => $request->phone,
                'sms_message' => $request->message
            ], 200); // Return 200 to not break the registration flow
        }

        $client = new Client($sid, $token);

        try {
            $client->messages->create($request->phone, [
                'from' => $from,
                'body' => $request->message,
            ]);
            return response()->json(['message' => 'SMS sent successfully']);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to send SMS', 
                'error' => $e->getMessage(),
                'phone' => $request->phone,
                'sms_message' => $request->message
            ], 500);
        }
    }
}
