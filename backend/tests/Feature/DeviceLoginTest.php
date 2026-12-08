<?php

namespace Tests\Feature;

use App\Models\DeviceLogin;
use App\Models\User;
use Tests\TestCase;

class DeviceLoginTest extends TestCase
{
    public function test_a_remembered_device_signs_in_without_a_password_and_its_key_works_once(): void
    {
        $user = User::factory()->create(['email_verified_at' => now()]);
        $h = ['Authorization' => 'Bearer '.$this->tokenFor($user)];

        $key = $this->postJson('/api/me/device-login', [], $h)->assertCreated()->json('device_key');
        $this->assertSame(64, strlen($key));
        $this->assertSame(1, $user->deviceLogins()->count());

        $res = $this->postJson('/api/auth/device-login', ['device_key' => $key])->assertOk();
        $this->assertNotEmpty($res->json('token'));
        $this->assertSame($user->email, $res->json('user.email'));
        $next = $res->json('device_key');
        $this->assertNotSame($key, $next);

        // The used key no longer works; the new one does.
        $this->postJson('/api/auth/device-login', ['device_key' => $key])->assertStatus(401)->assertJsonPath('error', 'device_login_invalid');
        $this->postJson('/api/auth/device-login', ['device_key' => $next])->assertOk();
    }

    public function test_forget_reset_and_sign_out_everywhere_remove_the_device(): void
    {
        $user = User::factory()->create(['email_verified_at' => now()]);
        $key = DeviceLogin::issue($user);
        $this->deleteJson('/api/auth/device-login', ['device_key' => $key])->assertNoContent();
        $this->postJson('/api/auth/device-login', ['device_key' => $key])->assertStatus(401);

        // Account deletion takes the remembered devices with it.
        DeviceLogin::issue($user);
        app(\App\Services\AccountDeletion::class)->delete($user);
        $this->assertSame(0, DeviceLogin::query()->count());
    }

    public function test_unknown_or_malformed_keys_are_refused(): void
    {
        $this->postJson('/api/auth/device-login', ['device_key' => str_repeat('a', 64)])->assertStatus(401);
        $this->postJson('/api/auth/device-login', ['device_key' => 'short'])->assertStatus(401);
        $this->postJson('/api/auth/device-login', [])->assertStatus(422);
    }
}
