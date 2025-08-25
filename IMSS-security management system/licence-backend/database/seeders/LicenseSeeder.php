<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\License;
use App\Models\SecurityLog;

class LicenseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create sample licenses
        $licenses = [
            [
                'shop_name' => 'Tech Solutions Inc',
                'owner_name' => 'John Smith',
                'phone' => '+1-555-0123',
                'domain' => 'techsolutions.com',
                'email' => 'john@techsolutions.com',
                'license_key' => 'LIC-A1B2C3D4',
                'activated_date' => now()->subMonths(3),
                'expired_date' => now()->addMonths(9),
                'max_users' => 25,
                'status' => 'Active'
            ],
            [
                'shop_name' => 'Digital Marketing Pro',
                'owner_name' => 'Sarah Johnson',
                'phone' => '+1-555-0456',
                'domain' => 'digitalmarketingpro.com',
                'email' => 'sarah@digitalmarketingpro.com',
                'license_key' => 'LIC-E5F6G7H8',
                'activated_date' => now()->subMonths(1),
                'expired_date' => now()->addMonths(11),
                'max_users' => 15,
                'status' => 'Active'
            ],
            [
                'shop_name' => 'Web Design Studio',
                'owner_name' => 'Mike Wilson',
                'phone' => '+1-555-0789',
                'domain' => 'webdesignstudio.com',
                'email' => 'mike@webdesignstudio.com',
                'license_key' => 'LIC-I9J0K1L2',
                'activated_date' => now()->subMonths(6),
                'expired_date' => now()->subDays(5),
                'max_users' => 10,
                'status' => 'Expired'
            ],
            [
                'shop_name' => 'E-commerce Plus',
                'owner_name' => 'Lisa Brown',
                'phone' => '+1-555-0321',
                'domain' => 'ecommerceplus.com',
                'email' => 'lisa@ecommerceplus.com',
                'license_key' => 'LIC-M3N4O5P6',
                'activated_date' => now()->subMonths(2),
                'expired_date' => now()->addMonths(10),
                'max_users' => 50,
                'status' => 'Active'
            ],
            [
                'shop_name' => 'Mobile App Dev',
                'owner_name' => 'David Lee',
                'phone' => '+1-555-0654',
                'domain' => 'mobileappdev.com',
                'email' => 'david@mobileappdev.com',
                'license_key' => 'LIC-Q7R8S9T0',
                'activated_date' => now()->subMonths(4),
                'expired_date' => now()->addDays(15),
                'max_users' => 20,
                'status' => 'Active'
            ]
        ];

        foreach ($licenses as $licenseData) {
            License::create($licenseData);
        }

        // Create sample security logs
        $activities = ['License Check', 'License Renewal', 'License Expired', 'License Activation'];
        $statuses = ['Active', 'Inactive', 'Expired'];

        $licenses = License::all();
        
        foreach ($licenses as $license) {
            for ($i = 0; $i < rand(2, 5); $i++) {
                SecurityLog::create([
                    'activity' => $activities[array_rand($activities)],
                    'user_email' => $license->email,
                    'timestamp' => now()->subDays(rand(1, 30)),
                    'status' => $statuses[array_rand($statuses)],
                    'license_id' => $license->id
                ]);
            }
        }
    }
} 