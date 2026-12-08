import { router, useRootNavigationState, type Href } from 'expo-router';
import { useCallback } from 'react';

import { toast } from '@/components/Toaster';
import { useI18n } from '@/i18n';
import type { StringKey } from '@/i18n/strings';
import { useStore } from '@/store/useStore';

import { AuthError, type Session } from './types';
import { rememberAccount } from './remembered';
import { missingProfile, useSession } from './useSession';

/** Routes that belong to the sign-in / sign-up flow and close together when it finishes. */
const FLOW = /^(auth\/|business\/(register|plans))/;

type NavState = { routes?: { name: string; state?: NavState }[] } | undefined;

/** The root navigator wraps the app's stack in a single `__root` route; unwrap to the real stack. */
function stackRoutes(state: NavState) {
  let s = state;
  while (s?.routes?.length === 1 && s.routes[0].state) s = s.routes[0].state;
  return s?.routes ?? [];
}

/** Maps an error from any backend to a message key. */
export function authErrorKey(e: unknown): StringKey {
  const code = e instanceof AuthError ? e.code : (e as { code?: string })?.code;
  switch (code) {
    case 'invalid_credentials':
      return 'errInvalidCredentials';
    case 'email_taken':
      return 'errEmailTaken';
    case 'otp_invalid':
      return 'errOtpInvalid';
    case 'otp_expired':
      return 'errOtpExpired';
    case 'too_many_attempts':
      return 'errTooManyAttempts';
    case 'resend_too_soon':
      return 'errResendTooSoon';
    case 'network':
      return 'errNetwork';
    case 'session_expired':
      return 'errSessionExpired';
    case 'slot_taken':
      return 'errSlotTaken';
    case 'overlaps_bookings':
      return 'errOverlapsBookings';
    case 'too_late_to_cancel':
      return 'errTooLateToCancel';
    case 'not_reviewable':
      return 'errNotReviewable';
    case 'forbidden':
      return 'errForbidden';
    case 'subscription_required':
      return 'errSubscription';
    case 'plan_required':
      return 'errPlanRequired';
    case 'slug_taken':
      return 'errSlugTaken';
    case 'slug_reserved':
      return 'errSlugReserved';
    case 'slug_invalid':
      return 'errSlugInvalid';
    case 'booking_external':
      return 'errBookingExternal';
    case 'hold_expired':
      return 'errHoldExpired';
    case 'code_used':
      return 'errCodeUsed';
    case 'own_salon':
      return 'errOwnSalon';
    case 'already_checked_in':
      return 'errAlreadyCheckedIn';
    case 'not_checked_in':
      return 'errNotCheckedIn';
    case 'master_taken':
      return 'errMasterTaken';
    case 'review_limit':
      return 'errReviewLimit';
    case 'waitlist_limit':
      return 'errWaitlistLimit';
    case 'has_bookings':
      return 'errHasBookings';
    case 'master_limit':
      return 'errMasterLimit';
    case 'too_many_masters':
      return 'errTooManyMasters';
    default:
      return 'errUnknown';
  }
}

/**
 * Closes every account screen on top of the stack and returns to where the
 * flow was opened from (a booking, a review, the profile tab…), optionally
 * opening another screen afterwards.
 */
export function useExitAuthFlow() {
  const state = useRootNavigationState();
  return useCallback(
    (then?: Href) => {
      const routes = stackRoutes(state as NavState);
      let n = 0;
      for (let i = routes.length - 1; i >= 0 && FLOW.test(routes[i].name); i--) n++;
      // Opened straight into sign-in (a web link): nothing behind it to go back to.
      if (n > 0 && n >= routes.length) {
        router.replace(then ?? '/');
        return;
      }
      if (n > 0 && router.canDismiss()) router.dismiss(n);
      else if (router.canGoBack()) router.back();
      if (then) router.push(then);
    },
    [state],
  );
}

/** Stores the session and decides where a fresh sign-in goes next. */
export function useFinishSignIn() {
  const i18n = useI18n();
  const exit = useExitAuthFlow();
  const setSession = useSession((s) => s.setSession);
  return useCallback(
    (session: Session, opts?: { remembered?: boolean }) => {
      setSession(session);
      // Remember this account on this device for "Continue as …" (a device sign-in already has its key).
      if (!opts?.remembered) void rememberAccount(session);
      // Reviews show this name; keep it in step with the account.
      const { firstName, lastName } = session.user;
      if (firstName) {
        useStore.getState().setName(`${firstName}${lastName ? ` ${lastName[0]}.` : ''}`);
      }
      useStore.getState().setAuthPrompted();
      if (missingProfile(session.user)) {
        router.replace('/auth/complete');
        return;
      }
      if (session.user.role === 'business' && !session.business?.subscription) {
        router.replace('/business/plans');
        return;
      }
      toast(i18n.t('welcomeUser', { name: firstName || session.user.email }));
      // Salon owners go to their panel; a master the owner invited goes to their own cabinet.
      exit(session.user.role === 'business' ? '/business' : session.staff && !session.business ? '/staff' : undefined);
    },
    [exit, i18n, setSession],
  );
}

/** Use before booking or reviewing: returns true if signed in, otherwise opens sign-in. */
export function requireSignIn(reason: StringKey, message: string): boolean {
  if (useSession.getState().session) return true;
  toast(message, 'info');
  // The customer's door: "Continue as …" if this device remembers them, else sign up or sign in.
  router.push({ pathname: '/auth/customer', params: { reason } });
  return false;
}
