import type { CategoryId, Coords, Master, Service } from '@/data/types';
import type { Loc } from '@/i18n/types';

export type Gender = 'male' | 'female';
export type Role = 'customer' | 'business';
export type Provider = 'password' | 'google' | 'apple';

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  /** E.164, e.g. +994501234567. Empty until the user adds it (social sign-in). */
  phone: string;
  /** ISO date, YYYY-MM-DD. Empty until the user adds it. */
  birthDate: string;
  gender: Gender | null;
  role: Role;
  provider: Provider;
  emailVerified: boolean;
  createdAt: string;
};

/** Who a venue serves. Drives which places a signed-in user sees. */
export type Audience = 'all' | 'women' | 'men';

export type PlanId = 'sade' | 'ferdi' | 'start' | 'pro' | 'couture' | 'couture_plus';
/** beauty: salons and barbershops (the main market). couture: brand showrooms. */
export type Market = 'beauty' | 'couture';

/** What a plan unlocks (server: config usta.plan_features). */
export type Feature =
  | 'listing'
  | 'qr_reviews'
  | 'replies'
  | 'gallery'
  | 'booking_link'
  | 'click_report'
  | 'booking'
  | 'whatsapp_addon'
  | 'personal_page'
  | 'branches'
  | 'managers'
  | 'deposits'
  | 'waitlist'
  | 'stats'
  | 'staff'
  | 'priority_support';

/** One salon location the signed-in person may run. */
export type Location = {
  id: string;
  name: string;
  address: string;
  district: string;
  status: 'pending_review' | 'live' | 'suspended';
  isMain: boolean;
  role: 'owner' | 'manager';
};

export type Subscription = {
  plan: PlanId;
  status: 'trialing' | 'active' | 'past_due' | 'expired';
  startedAt: string;
  trialEndsAt: string;
  /** Paid until (active plans). */
  currentPeriodEnd?: string | null;
  /** What the last payment bought. */
  billingPeriod?: 'month' | 'year';
  /**
   * The end of the 7-day grace after the trial or paid period: until then a
   * lapsed salon stays listed and bookable. Older servers omit it.
   */
  graceEndsAt?: string | null;
};

export type Photo = { id: string; url: string };

export type Hours = { open: string; close: string };

export type Business = {
  id: string;
  ownerId: string;
  salonName: string;
  categories: CategoryId[];
  /** Which plans and wording apply; the server's, else from the categories. */
  market?: Market;
  district: string;
  address: string;
  audience: Audience;
  /** New venues are reviewed before they appear in search. */
  status: 'pending_review' | 'live' | 'suspended';
  subscription: Subscription | null;
  createdAt: string;
  /** The public venue id once the salon has one. */
  salonId?: string | null;
  coords?: Coords | null;
  about?: Loc | null;
  phone?: string;
  whatsapp?: string;
  hours?: Hours;
  /** 0 = Sunday … 6 = Saturday. */
  closedDays?: number[];
  /** Per weekday (0 = Sunday): opening hours, or null when closed. */
  hoursWeek?: (Hours | null)[] | null;
  logoUrl?: string | null;
  masters?: Master[];
  services?: Service[];
  photos?: Photo[];
  /** A Pro branch: billed through the main salon. */
  parentId?: string | null;
  /** owner, or a manager the owner invited (no billing, branches or team). */
  role?: 'owner' | 'manager';
  features?: Feature[];
  /** Every location this person may switch to. */
  locations?: Location[];
  /** Sadə and up: where "Book" sends clients (DIKIDI, a website, wa.me…). */
  bookingUrl?: string | null;
  /** Fərdi, Start and Pro: the personal page address, <slug>.yazilnow.az. */
  slug?: string | null;
  pageUrl?: string | null;
  /**
   * Fərdi, Start and Pro: the link for an Instagram bio or a message to clients. The
   * personal page, or <site>/u/<salon id> until an address is picked. Not on Sadə.
   */
  shareUrl?: string | null;
  /** Voice assistant add-on: this month's minutes (pack, used, extra past the pack, cap). */
  voice?: {
    month: string;
    pack: number;
    used: number;
    extra: number;
    owed: number;
    cap: number;
    capped: boolean;
    until: string | null;
    active: boolean;
    extraPrice: number;
  } | null;
  /** WhatsApp add-on: messages left and until when. */
  /** available: false while the server can't send WhatsApp messages yet (then the pack isn't sold). */
  whatsappPack?: { left: number; until: string | null; available?: boolean };
};

/** A master's own cabinet: the owner invited this person as staff. */
export type StaffSeat = { salonId: string; salonName: string; masterId: string; masterName: string };

export type Session = { token: string; user: User; business: Business | null; staff?: StaffSeat | null };

export type OtpPurpose = 'register' | 'reset';

/** What the server tells the app after it emails a one-time code. */
export type OtpChallenge = {
  email: string;
  purpose: OtpPurpose;
  expiresAt: string;
  /** The earliest time "send again" is allowed. */
  resendAt: string;
  /**
   * Local demo backend only: the code that would have been emailed. A real
   * backend never returns it.
   */
  demoCode?: string;
};

export type RegisterInput = {
  firstName: string;
  lastName: string;
  phone: string;
  birthDate: string;
  gender: Gender;
  email: string;
  password: string;
};

export type BusinessRegisterInput = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  salonName: string;
  categories: CategoryId[];
  district: string;
  address: string;
  audience: Audience;
  /** The page address: <slug>.yazilnow.az on Fərdi, link.yazilnow.az/<slug> on Start and Pro. */
  slug?: string;
  /** The plan picked first; its trial starts with the sign-up. */
  plan?: PlanId;
};

export type ProfilePatch = Partial<Pick<User, 'firstName' | 'lastName' | 'phone' | 'birthDate' | 'gender'>>;

export type SocialProfile = {
  /** Google ID token or Apple identity token. The backend verifies it. */
  idToken: string;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

export type AuthErrorCode =
  | 'master_limit'
  | 'too_many_masters'
  | 'invalid_credentials'
  | 'device_login_invalid'
  | 'email_taken'
  | 'not_verified'
  | 'otp_invalid'
  | 'otp_expired'
  | 'too_many_attempts'
  | 'resend_too_soon'
  | 'not_found'
  | 'session_expired'
  | 'slot_taken'
  | 'overlaps_bookings'
  | 'too_late_to_cancel'
  | 'not_reviewable'
  | 'forbidden'
  | 'subscription_required'
  | 'plan_required'
  | 'booking_external'
  | 'hold_expired'
  | 'code_used'
  | 'own_salon'
  | 'review_limit'
  | 'waitlist_limit'
  | 'has_bookings'
  | 'already_checked_in'
  | 'not_checked_in'
  | 'master_taken'
  | 'validation'
  | 'network'
  | 'unknown';

export class AuthError extends Error {
  constructor(
    public code: AuthErrorCode,
    /** Field-level messages from the server (Laravel 422), keyed by field. */
    public fields?: Record<string, string>,
    /** For `not_verified`: a fresh code was sent. */
    public challenge?: OtpChallenge,
  ) {
    super(code);
    this.name = 'AuthError';
  }
}

/** The contract every backend implements: the on-device demo now, Laravel later. */
export interface AuthApi {
  readonly kind: 'demo' | 'http';
  register(input: RegisterInput): Promise<OtpChallenge>;
  registerBusiness(input: BusinessRegisterInput): Promise<OtpChallenge>;
  /** Confirms the emailed code for a new account and signs it in. */
  verifyEmail(email: string, code: string): Promise<Session>;
  resendOtp(email: string, purpose: OtpPurpose): Promise<OtpChallenge>;
  login(email: string, password: string): Promise<Session>;
  forgotPassword(email: string): Promise<OtpChallenge>;
  /** Exchanges a password-reset code for a short-lived reset token. */
  verifyResetCode(email: string, code: string): Promise<string>;
  resetPassword(resetToken: string, password: string): Promise<Session>;
  socialSignIn(provider: 'google' | 'apple', profile: SocialProfile): Promise<Session>;
  me(token: string): Promise<Session>;
  updateProfile(token: string, patch: ProfilePatch): Promise<User>;
  /** `period`: the billing picked on the plans screen, the default for the first payment. */
  startTrial(token: string, plan: PlanId, period?: 'month' | 'year'): Promise<Business>;
  logout(token: string): Promise<void>;
  /** "Continue as …": a key this device keeps to sign in again without a password. */
  issueDeviceKey(token: string): Promise<string>;
  /** Signs in with the device's key; returns the session and the key's replacement. */
  deviceLogin(deviceKey: string): Promise<Session & { deviceKey: string }>;
  forgetDevice(deviceKey: string): Promise<void>;
  /** Admin "Open salon panel": trades the one-time code for the owner's session. */
  handoff(code: string): Promise<Session>;
  /** Permanently deletes the account (App Store rule 5.1.1(v)). Password accounts confirm with the password. */
  deleteAccount(token: string, password?: string): Promise<void>;
  registerPushToken(token: string, pushToken: string, platform: 'ios' | 'android'): Promise<void>;
  unregisterPushToken(token: string, pushToken: string): Promise<void>;
}
