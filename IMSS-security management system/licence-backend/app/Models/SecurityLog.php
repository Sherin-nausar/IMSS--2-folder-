<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SecurityLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'activity',
        'user_email',
        'timestamp',
        'status',
        'license_id'
    ];

    protected $casts = [
        'timestamp' => 'datetime',
    ];

    public function license()
    {
        return $this->belongsTo(License::class);
    }
} 