<?php

namespace App\Http\Controllers;

use App\Exceptions\ApiException;
use App\Models\DeviceLogin;
use App\Services\SessionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/** "Continue as …": sign in again on a device that remembers the account, without a password. */
class DeviceLoginController extends Controller
{
    public function __construct(private SessionService $sessions) {}

    /** POST /me/device-login (signed in): remember this device. Returns the key, once. */
    public function store(Request $request): JsonResponse
    {
        return response()->json(['device_key' => DeviceLogin::issue($request->user(), $request->userAgent())], 201);
    }

    /** POST /auth/device-login {device_key}: a new session and a new key; the old key stops working. */
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate(['device_key' => ['required', 'string', 'max:100']]);
        [$user, $next] = DB::transaction(function () use ($data, $request) {
            $row = DeviceLogin::find($data['device_key']);
            $row = $row ? DeviceLogin::query()->lockForUpdate()->find($row->id) : null;
            if (! $row || ! $row->user || ! $row->user->isVerified()) {
                throw new ApiException(401, 'device_login_invalid', 'Sign in again with your email.');
            }
            $user = $row->user;
            $row->delete();

            return [$user, DeviceLogin::issue($user, $request->userAgent())];
        });

        return response()->json($this->sessions->open($user, $request) + ['device_key' => $next]);
    }

    /** POST /auth/handoff {code}: the one-time code from admin "Open salon panel" → the owner's session. */
    public function handoff(Request $request): JsonResponse
    {
        $data = $request->validate(['code' => ['required', 'string', 'size:64']]);
        $userId = \Illuminate\Support\Facades\Cache::pull('admin-handoff:'.hash('sha256', $data['code']));
        $user = $userId ? \App\Models\User::query()->find($userId) : null;
        if (! $user) {
            throw new ApiException(401, 'handoff_invalid', 'This link has expired. Open the panel from admin again.');
        }

        return response()->json($this->sessions->open($user, $request));
    }

    /** DELETE /auth/device-login {device_key}: forget this account on this device. */
    public function forget(Request $request): Response
    {
        $key = (string) $request->input('device_key', '');
        if ($key !== '') {
            DeviceLogin::query()->where('key_hash', DeviceLogin::hash($key))->delete();
        }

        return response()->noContent();
    }
}
