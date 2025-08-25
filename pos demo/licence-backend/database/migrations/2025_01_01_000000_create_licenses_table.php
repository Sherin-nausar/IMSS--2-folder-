<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('licenses', function (Blueprint $table) {
            $table->id();
            $table->string('shop_name');
            $table->string('owner_name');
            $table->string('phone');
            $table->string('domain');
            $table->string('license_key')->unique();
            $table->date('activated_date');
            $table->date('expired_date');
            $table->integer('max_users')->default(10);
            $table->enum('status', ['Active', 'Inactive', 'Expired'])->default('Active');
            $table->string('email');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('licenses');
    }
}; 