<?php

namespace App\Imports;

use App\Models\Customer;
use Maatwebsite\Excel\Concerns\ToModel;

class CustomerImport implements ToModel
{
    public function model(array $row)
    {
        if ($row[0] === 'shop_name') return null; // Skip header

        return new Customer([
            'shop_name' => $row[0],
            'owner_name' => $row[1],
            'phone' => $row[2],
            'domain' => $row[3],
            'license_key' => $row[4],
            'activated_date' => $row[5],
            'expired_date' => $row[6],
            'remaining_days' => $row[7],
            'max_users' => $row[8],
            'status' => $row[9],
        ]);
    }
}
