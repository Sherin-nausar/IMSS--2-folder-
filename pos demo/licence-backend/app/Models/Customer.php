<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    protected $fillable = [
        'shop_name',
        'owner_name',
        'phone',
        'domain',
        'license_key',
        'activated_date',
        'expired_date',
        'remaining_days',
        'max_users',
        'status'
    ];
}
