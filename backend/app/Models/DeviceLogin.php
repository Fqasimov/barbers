<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * A device that remembers an account ("Continue as …" without a password). The device holds a
 * random key; only its SHA-256 is stored. Each use swaps it for a new key, so a copied key works
 * at most once. Removed by a password reset, account deletion, admin "Sign out everywhere" and
 * "Forget this account" on the device.
 */
class DeviceLogin extends Model
{
    protected $guarded = [];

    protected function casts(): array
    {
        return ['last_used_at' => 'datetime'];
    }

    /** Most remembered devices per account; the oldest goes first. */
    public const PER_USER = 10;

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function hash(string $key): string
    {
        return hash('sha256', $key);
    }

    /** A new key for this user and device; returns the plain key (shown once, to the device). */
    public static function issue(User $user, ?string $label = null): string
    {
        $key = Str::random(64);
        self::query()->create([
            'user_id' => $user->id,
            'key_hash' => self::hash($key),
            'label' => $label ? mb_substr($label, 0, 120) : null,
            'last_used_at' => now(),
        ]);
        $keep = self::query()->where('user_id', $user->id)->latest('id')->limit(self::PER_USER)->pluck('id');
        self::query()->where('user_id', $user->id)->whereNotIn('id', $keep)->delete();

        return $key;
    }

    public static function find(string $key): ?self
    {
        return strlen($key) === 64 ? self::query()->where('key_hash', self::hash($key))->first() : null;
    }
}
