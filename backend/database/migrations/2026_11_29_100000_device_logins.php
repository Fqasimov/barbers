<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // "Continue as …": a device remembers the last account with a one-time key (stored hashed),
        // swapped for a new one at every use.
        Schema::create('device_logins', function (Blueprint $table) {
            $table->id();
            $table->string('user_id', 26)->index();
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            $table->char('key_hash', 64)->unique();
            $table->string('label', 120)->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('device_logins');
    }
};
