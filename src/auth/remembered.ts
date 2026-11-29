import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { authApi } from './index';
import type { Session } from './types';
import { secureStorage } from './useSession';

/** The last account signed in on this device, offered as one tap: "Continue as Leyla". */
export type Remembered = {
  /** The device's key (keychain on phones); swapped for a new one at every use. */
  key: string;
  email: string;
  name: string;
  role: 'customer' | 'business';
};

type State = {
  account: Remembered | null;
  hydrated: boolean;
  set: (a: Remembered | null) => void;
};

export const useRemembered = create<State>()(
  persist(
    (set) => ({
      account: null,
      hydrated: false,
      set: (account) => set({ account }),
    }),
    {
      name: 'yazilnow-remembered',
      storage: createJSONStorage(() => secureStorage),
      partialize: ({ account }) => ({ account }),
      onRehydrateStorage: () => () => useRemembered.setState({ hydrated: true }),
    },
  ),
);

const describe = (session: Session, key: string): Remembered => ({
  key,
  email: session.user.email,
  name: [session.user.firstName, session.user.lastName].filter(Boolean).join(' ') || session.user.email,
  role: session.user.role === 'business' ? 'business' : 'customer',
});

/** After any sign-in: remember this account on this device (quietly; never blocks signing in). */
export async function rememberAccount(session: Session): Promise<void> {
  try {
    const old = useRemembered.getState().account;
    if (old && old.email !== session.user.email) void authApi.forgetDevice(old.key).catch(() => undefined);
    const key = await authApi.issueDeviceKey(session.token);
    useRemembered.getState().set(describe(session, key));
  } catch {
    // Offline or an older server: the person just signs in the usual way next time.
  }
}

/** "Continue as …": a session without a password. Throws when the device was forgotten. */
export async function continueAsRemembered(): Promise<Session> {
  const account = useRemembered.getState().account;
  if (!account) throw new Error('nothing remembered');
  try {
    const { deviceKey, ...session } = await authApi.deviceLogin(account.key);
    useRemembered.getState().set(describe(session, deviceKey));
    return session;
  } catch (e) {
    // The key was used up, the password changed or the account is gone: forget it here too.
    useRemembered.getState().set(null);
    throw e;
  }
}

/** "Forget this account" on this device. */
export function forgetRemembered(): void {
  const account = useRemembered.getState().account;
  useRemembered.getState().set(null);
  if (account) void authApi.forgetDevice(account.key).catch(() => undefined);
}
