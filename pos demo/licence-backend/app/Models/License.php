<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class License extends Model
{
    use HasFactory;

    protected $fillable = [
        'shop_name',
        'owner_name',
        'phone',
        'domain',
        'license_key',
        'activated_date',
        'expired_date',
        'max_users',
        'status',
        'email'
    ];

    protected $casts = [
        'activated_date' => 'date',
        'expired_date' => 'date',
    ];

    public function getRemainingDaysAttribute()
    {
        if (!$this->expired_date) {
            return 0;
        }
        
        $remaining = now()->diffInDays($this->expired_date, false);
        return max(0, $remaining);
    }

    public function getStatusAttribute($value)
    {
        if ($this->expired_date && now()->isAfter($this->expired_date)) {
            return 'Expired';
        }
        
        return $value ?: 'Active';
    }
} 