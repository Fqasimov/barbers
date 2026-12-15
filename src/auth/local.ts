import AsyncStorage from '@react-native-async-storage/async-storage';

import { hashCode, hashPassword, randomHex, randomOtp, safeEqual } from './crypto';
import { settle, TRIAL_DAYS } from './plans';
import {
  AuthError,
  type AuthApi,
  type Business,
  type OtpChallenge,
  type OtpPurpose,
  type Session,
  type User,
} from './types';

/**
 * On-device stand-in for the Laravel backend, used until the API has a domain.
 * It keeps the same contract (`AuthApi`) and the same rules as the real
 * service: hashed passwords, emailed six-digit codes that expire, attempt
 * limits and resend cooldowns. Because there is no mail server yet, the code
 * is returned as `demoCode` and shown on the verification screen instead of
 * being emailed.
 *
 * It is a demo: data lives on this device only and nothing here is a security
 * boundary. Switch to the HTTP backend by setting EXPO_PUBLIC_API_URL.
 */

const KEY = 'usta-demo-backend-v1';
const OTP_TTL_MS = 10 * 60_000;
const OTP_RESEND_MS = 60_000;
const OTP_MAX_ATTEMPTS = 5;
const RESET_TTL_MS = 15 * 60_000;

type StoredUser = User & { salt: string; hash: string | null };
type StoredOtp = {
  email: string;
  purpose: OtpPurpose;
  salt: string;
  codeHash: string;
  expiresAt: number;
  resendAt: number;
  attempts: number;
};
type Db = {
  users: StoredUser[];
  businesses: Business[];
  otps: StoredOtp[];
  sessions: { token: string; userId: string }[];
  /** Remembered devices: key → user. */
  devices?: Record<string, string>;
  resets: { token: string; email: string; expiresAt: number }[];
};

/**
 * The seeded demo account (verified). Only a salted hash is stored; it was made
 * with scripts/hash-demo-password.mjs. Phone, date of birth and gender are left
 * for the owner to fill in on first sign-in.
 */
const DEMO_USER: StoredUser = {
  id: 'u_demo_faiq',
  firstName: 'Faiq',
  lastName: 'Farid',
  email: 'demo@yazilnow.az',
  phone: '',
  birthDate: '',
  gender: null,
  role: 'business',
  provider: 'password',
  emailVerified: true,
  createdAt: '2026-10-06T00:00:00.000Z',
  salt: '85211b4d6254eb3fa6aa4c004b63483f',
  hash: '5203a210e79c78881c70452588ace8d69137420ce05c5265cfcc199dca775aaf',
};

/** The demo account's barbershop: live, on a Pro trial, with services and masters, so every tool can be tried. */
function demoBarbershop(): Business {
  const now = Date.now();
  const L = (az: string, ru: string, en: string) => ({ az, ru, en });
  const days = [1, 2, 3, 4, 5, 6];
  return {
    id: 'b_demo_faiq',
    ownerId: DEMO_USER.id,
    salonId: 'b_demo_faiq',
    salonName: 'Faiq Barbershop',
    categories: ['barber'],
    district: 'Nəsimi',
    address: 'Nizami küç. 90',
    audience: 'men',
    status: 'live',
    createdAt: new Date(now).toISOString(),
    coords: { latitude: 40.3777, longitude: 49.8436 },
    phone: '+994501234567',
    whatsapp: '994501234567',
    hours: { open: '10:00', close: '21:00' },
    closedDays: [0],
    about: L(
      'Klassik və müasir kişi kəsimləri.',
      'Классические и современные мужские стрижки.',
      'Classic and modern men’s cuts.',
    ),
    role: 'owner',
    subscription: settle({
      plan: 'pro',
      status: 'trialing',
      billingPeriod: 'month',
      startedAt: new Date(now).toISOString(),
      trialEndsAt: new Date(now + TRIAL_DAYS * 86_400_000).toISOString(),
    }),
    services: [
      {
        id: 's_demo_cut',
        key: 'haircut',
        name: L('Saç kəsimi', 'Стрижка', 'Haircut'),
        category: 'barber',
        durationMin: 45,
        price: 25,
        deposit: { type: 'none', value: 0 },
      },
      {
        id: 's_demo_fade',
        key: 'fade',
        name: L('Fade', 'Фейд', 'Fade'),
        category: 'barber',
        durationMin: 60,
        price: 35,
        deposit: { type: 'none', value: 0 },
      },
      {
        id: 's_demo_beard',
        key: 'beard',
        name: L('Saqqal', 'Борода', 'Beard trim'),
        category: 'barber',
        durationMin: 30,
        price: 15,
        deposit: { type: 'none', value: 0 },
      },
    ],
    masters: [
      {
        id: 'm_demo_1',
        name: 'Rauf Məmmədov',
        role: L('Bərbər', 'Барбер', 'Barber'),
        years: 8,
        rating: 0,
        reviewCount: 0,
        serviceIds: ['s_demo_cut', 's_demo_fade', 's_demo_beard'],
        workDays: days,
        shift: { start: '10:00', end: '20:00' },
        tone: 'oxblood',
        languages: ['az', 'ru'],
      },
      {
        id: 'm_demo_2',
        name: 'Elvin Quliyev',
        role: L('Bərbər', 'Барбер', 'Barber'),
        years: 4,
        rating: 0,
        reviewCount: 0,
        serviceIds: ['s_demo_cut', 's_demo_beard'],
        workDays: days,
        shift: { start: '12:00', end: '21:00' },
        tone: 'navy',
        languages: ['az', 'en'],
      },
    ],
    photos: [],
  };
}

/**
 * A couture brand's demo account, to show showroom owners their dashboard: a showroom on the
 * Couture trial with showroom visits and fittings. Hash made with scripts/hash-demo-password.mjs.
 */
const DEMO_COUTURE_USER: StoredUser = {
  id: 'u_demo_couture',
  firstName: 'Nərmin',
  lastName: 'Əliyeva',
  email: 'showroom@yazilnow.az',
  phone: '+994501234568',
  birthDate: '',
  gender: null,
  role: 'business',
  provider: 'password',
  emailVerified: true,
  createdAt: '2026-11-23T00:00:00.000Z',
  salt: 'd5d25fd098b0bd2d128af163ac6245b7',
  hash: 'c31b6e1ae66a72d2aba397db73a701629b6ceb6bc53a54c16b86295ee95c0322',
};

function demoShowroom(): Business {
  const now = Date.now();
  const L = (az: string, ru: string, en: string) => ({ az, ru, en });
  const days = [1, 2, 3, 4, 5, 6];
  return {
    id: 'b_demo_couture',
    ownerId: DEMO_COUTURE_USER.id,
    salonId: 'b_demo_couture',
    salonName: 'Atelier Nərmin',
    categories: ['couture'],
    district: 'Səbail',
    address: 'Neftçilər pr. 9',
    audience: 'women',
    status: 'live',
    createdAt: new Date(now).toISOString(),
    coords: { latitude: 40.3656, longitude: 49.8352 },
    phone: '+994501234568',
    whatsapp: '994501234568',
    hours: { open: '11:00', close: '20:00' },
    closedDays: [0],
    about: L(
      'Axşam və gəlinlik geyimləri. Showroomda stilistlə görün, geyinib baxın.',
      'Вечерние и свадебные платья. Примерка в шоуруме со стилистом.',
      'Evening and bridal wear. Try the pieces on in the showroom with a stylist.',
    ),
    role: 'owner',
    subscription: settle({
      plan: 'couture',
      status: 'trialing',
      billingPeriod: 'month',
      startedAt: new Date(now).toISOString(),
      trialEndsAt: new Date(now + TRIAL_DAYS * 86_400_000).toISOString(),
    }),
    services: [
      {
        id: 's_dc_visit',
        key: 'showroom',
        name: L('Showroom ziyarəti', 'Визит в шоурум', 'Showroom visit'),
        category: 'couture',
        durationMin: 60,
        price: 0,
        deposit: { type: 'none', value: 0 },
      },
      {
        id: 's_dc_fit',
        key: 'fitting',
        name: L('Ölçü və uyğunlaşdırma', 'Примерка и подгонка', 'Fitting and alterations'),
        category: 'couture',
        durationMin: 45,
        price: 0,
        deposit: { type: 'none', value: 0 },
      },
    ],
    masters: [
      {
        id: 'm_dc_1',
        name: 'Leyla Həsənova',
        role: L('Stilist', 'Стилист', 'Stylist'),
        years: 6,
        rating: 0,
        reviewCount: 0,
        serviceIds: ['s_dc_visit', 's_dc_fit'],
        workDays: days,
        shift: { start: '11:00', end: '20:00' },
        tone: 'oxblood',
        languages: ['az', 'ru', 'en'],
      },
    ],
    photos: [],
  };
}

const empty = (): Db => ({
  users: [DEMO_USER, DEMO_COUTURE_USER],
  businesses: [demoBarbershop(), demoShowroom()],
  otps: [],
  sessions: [],
  resets: [],
});

let cache: Db | null = null;
async function load(): Promise<Db> {
  if (cache) return settleAll(cache);
  const raw = await AsyncStorage.getItem(KEY);
  const db: Db = raw ? (JSON.parse(raw) as Db) : empty();
  if (!db.users.some((u) => u.id === DEMO_USER.id)) db.users.push(DEMO_USER);
  if (!db.users.some((u) => u.id === DEMO_COUTURE_USER.id)) db.users.push(DEMO_COUTURE_USER);
  if (!db.businesses.some((b) => b.ownerId === DEMO_COUTURE_USER.id)) db.businesses.push(demoShowroom());
  // Older demo stores: the account is now a salon owner with a barbershop.
  const me = db.users.find((u) => u.id === DEMO_USER.id)!;
  if (!db.businesses.some((b) => b.ownerId === me.id)) {
    me.role = 'business';
    db.businesses.push(demoBarbershop());
  }
  cache = db;
  return settleAll(db);
}

/** What the server's scheduled job does: statuses follow the dates; retired plans become Pro. */
function settleAll(db: Db): Db {
  for (const b of db.businesses) {
    if (!b.subscription) continue;
    if (!['sade', 'ferdi', 'start', 'pro', 'couture', 'couture_plus'].includes(b.subscription.plan))
      b.subscription.plan = 'pro';
    b.subscription = settle(b.subscription);
  }
  return db;
}
async function save(db: Db) {
  cache = db;
  await AsyncStorage.setItem(KEY, JSON.stringify(db));
}

const norm = (email: string) => email.trim().toLowerCase();
const publicUser = ({ salt: _s, hash: _h, ...u }: StoredUser): User => u;
/**
 * Answers are copies, like a real API's JSON: the app's state must never share
 * objects with this store, or in-place updates here would go unnoticed there.
 */
const copy = <T>(v: T): T => (v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T));
const businessOf = (db: Db, userId: string) => copy(db.businesses.find((b) => b.ownerId === userId) ?? null);
/** A little latency so loading states are exercised like they will be on a network. */
const pause = () => new Promise((r) => setTimeout(r, 350));

async function issueOtp(db: Db, email: string, purpose: OtpPurpose, force = false): Promise<OtpChallenge> {
  const now = Date.now();
  const prev = db.otps.find((o) => o.email === email && o.purpose === purpose);
  if (prev && !force && prev.resendAt > now) throw new AuthError('resend_too_soon');
  const code = randomOtp();
  const salt = randomHex(8);
  const otp: StoredOtp = {
    email,
    purpose,
    salt,
    codeHash: await hashCode(code, salt),
    expiresAt: now + OTP_TTL_MS,
    resendAt: now + OTP_RESEND_MS,
    attempts: 0,
  };
  db.otps = [...db.otps.filter((o) => !(o.email === email && o.purpose === purpose)), otp];
  await save(db);
  return {
    email,
    purpose,
    expiresAt: new Date(otp.expiresAt).toISOString(),
    resendAt: new Date(otp.resendAt).toISOString(),
    demoCode: code,
  };
}

async function checkOtp(db: Db, email: string, purpose: OtpPurpose, code: string) {
  const otp = db.otps.find((o) => o.email === email && o.purpose === purpose);
  if (!otp) throw new AuthError('otp_expired');
  if (Date.now() > otp.expiresAt) throw new AuthError('otp_expired');
  if (otp.attempts >= OTP_MAX_ATTEMPTS) throw new AuthError('too_many_attempts');
  const ok = safeEqual(await hashCode(code, otp.salt), otp.codeHash);
  if (!ok) {
    otp.attempts += 1;
    await save(db);
    throw new AuthError(otp.attempts >= OTP_MAX_ATTEMPTS ? 'too_many_attempts' : 'otp_invalid');
  }
  db.otps = db.otps.filter((o) => o !== otp);
}

async function openSession(db: Db, user: StoredUser): Promise<Session> {
  const token = randomHex(24);
  db.sessions.push({ token, userId: user.id });
  await save(db);
  return { token, user: publicUser(user), business: businessOf(db, user.id) };
}

function userFor(db: Db, token: string): StoredUser {
  const s = db.sessions.find((x) => x.token === token);
  const user = s && db.users.find((u) => u.id === s.userId);
  if (!user) throw new AuthError('session_expired');
  return user;
}

async function newUser(
  db: Db,
  fields: Omit<User, 'id' | 'createdAt' | 'emailVerified'>,
  password: string | null,
): Promise<StoredUser> {
  const salt = randomHex(16);
  const user: StoredUser = {
    ...fields,
    id: `u_${randomHex(8)}`,
    emailVerified: false,
    createdAt: new Date().toISOString(),
    salt,
    hash: password ? await hashPassword(password, salt) : null,
  };
  db.users.push(user);
  return user;
}

/** Social tokens are verified by the real backend; the demo only reads the claims. */
function claimsOf(idToken: string): { email?: string; given_name?: string; family_name?: string; sub?: string } {
  try {
    const part = idToken.split('.')[1] ?? '';
    const json = atob(
      part
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .padEnd(Math.ceil(part.length / 4) * 4, '='),
    );
    return JSON.parse(json);
  } catch {
    return {};
  }
}

export const localApi: AuthApi = {
  kind: 'demo',

  async register(input) {
    await pause();
    const db = await load();
    const email = norm(input.email);
    const existing = db.users.find((u) => u.email === email);
    if (existing?.emailVerified) throw new AuthError('email_taken');
    if (existing) db.users = db.users.filter((u) => u !== existing);
    const { password, ...rest } = input;
    await newUser(db, { ...rest, email, role: 'customer', provider: 'password' }, password);
    return issueOtp(db, email, 'register', true);
  },

  async registerBusiness(input) {
    await pause();
    const db = await load();
    const email = norm(input.email);
    const existing = db.users.find((u) => u.email === email);
    if (existing?.emailVerified) throw new AuthError('email_taken');
    if (existing) {
      db.users = db.users.filter((u) => u !== existing);
      db.businesses = db.businesses.filter((b) => b.ownerId !== existing.id);
    }
    const { password, salonName, categories, district, address, audience, ...owner } = input;
    const user = await newUser(
      db,
      { ...owner, email, birthDate: '', gender: null, role: 'business', provider: 'password' },
      password,
    );
    db.businesses.push({
      id: `b_${randomHex(8)}`,
      ownerId: user.id,
      salonName,
      categories,
      district,
      address,
      audience,
      status: 'pending_review',
      // The plan picked first starts its trial with the sign-up.
      subscription: input.plan
        ? settle({
            plan: input.plan,
            status: 'trialing',
            billingPeriod: 'month',
            startedAt: new Date().toISOString(),
            trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 86_400_000).toISOString(),
          })
        : null,
      createdAt: new Date().toISOString(),
    });
    return issueOtp(db, email, 'register', true);
  },

  async verifyEmail(email, code) {
    await pause();
    const db = await load();
    const e = norm(email);
    await checkOtp(db, e, 'register', code);
    const user = db.users.find((u) => u.email === e);
    if (!user) throw new AuthError('not_found');
    user.emailVerified = true;
    return openSession(db, user);
  },

  async resendOtp(email, purpose) {
    await pause();
    const db = await load();
    return issueOtp(db, norm(email), purpose);
  },

  async login(email, password) {
    await pause();
    const db = await load();
    const user = db.users.find((u) => u.email === norm(email));
    // Same error for unknown email and wrong password, so accounts can't be probed.
    if (!user?.hash || !safeEqual(await hashPassword(password, user.salt), user.hash)) {
      throw new AuthError('invalid_credentials');
    }
    if (!user.emailVerified) {
      throw new AuthError('not_verified', undefined, await issueOtp(db, user.email, 'register', true));
    }
    return openSession(db, user);
  },

  async forgotPassword(email) {
    await pause();
    const db = await load();
    const e = norm(email);
    // Real backend: always 202 so it never reveals whether an email is registered.
    if (!db.users.some((u) => u.email === e && u.hash)) {
      const now = Date.now();
      return {
        email: e,
        purpose: 'reset',
        expiresAt: new Date(now + OTP_TTL_MS).toISOString(),
        resendAt: new Date(now + OTP_RESEND_MS).toISOString(),
      };
    }
    return issueOtp(db, e, 'reset', true);
  },

  async verifyResetCode(email, code) {
    await pause();
    const db = await load();
    const e = norm(email);
    await checkOtp(db, e, 'reset', code);
    const token = randomHex(24);
    db.resets = [...db.resets.filter((r) => r.email !== e), { token, email: e, expiresAt: Date.now() + RESET_TTL_MS }];
    await save(db);
    return token;
  },

  async resetPassword(resetToken, password) {
    await pause();
    const db = await load();
    const reset = db.resets.find((r) => r.token === resetToken);
    if (!reset || Date.now() > reset.expiresAt) throw new AuthError('otp_expired');
    const user = db.users.find((u) => u.email === reset.email);
    if (!user) throw new AuthError('not_found');
    user.salt = randomHex(16);
    user.hash = await hashPassword(password, user.salt);
    user.emailVerified = true;
    db.resets = db.resets.filter((r) => r !== reset);
    // Changing the password signs out every other device.
    db.sessions = db.sessions.filter((s) => s.userId !== user.id);
    return openSession(db, user);
  },

  async socialSignIn(provider, profile) {
    await pause();
    const db = await load();
    const claims = claimsOf(profile.idToken);
    const email = norm(profile.email ?? claims.email ?? '');
    if (!email) throw new AuthError('validation', { email: 'missing' });
    let user = db.users.find((u) => u.email === email);
    if (!user) {
      user = await newUser(
        db,
        {
          firstName: profile.firstName ?? claims.given_name ?? '',
          lastName: profile.lastName ?? claims.family_name ?? '',
          email,
          phone: '',
          birthDate: '',
          gender: null,
          role: 'customer',
          provider,
        },
        null,
      );
    }
    // The provider has already verified the address.
    user.emailVerified = true;
    return openSession(db, user);
  },

  async me(token) {
    const db = await load();
    const user = userFor(db, token);
    return { token, user: publicUser(user), business: businessOf(db, user.id) };
  },

  async updateProfile(token, patch) {
    await pause();
    const db = await load();
    const user = userFor(db, token);
    Object.assign(user, patch);
    await save(db);
    return publicUser(user);
  },

  async startTrial(token, plan, period = 'month') {
    await pause();
    const db = await load();
    const user = userFor(db, token);
    const business = db.businesses.find((b) => b.ownerId === user.id);
    if (!business) throw new AuthError('not_found');
    if (!['sade', 'ferdi', 'start', 'pro', 'couture', 'couture_plus'].includes(plan)) throw new AuthError('validation');
    // One free trial per business; choosing again only switches the plan.
    const now = new Date();
    business.subscription = business.subscription
      ? {
          ...business.subscription,
          plan,
          billingPeriod: business.subscription.currentPeriodEnd ? business.subscription.billingPeriod : period,
        }
      : settle({
          plan,
          status: 'trialing',
          billingPeriod: period,
          startedAt: now.toISOString(),
          trialEndsAt: new Date(now.getTime() + TRIAL_DAYS * 86_400_000).toISOString(),
        });
    await save(db);
    return copy(business);
  },

  async issueDeviceKey(token) {
    const db = await load();
    const user = userFor(db, token);
    const key = randomHex(32);
    db.devices = { ...db.devices, [key]: user.id };
    await save(db);
    return key;
  },

  async handoff() {
    throw new AuthError('session_expired');
  },

  async deviceLogin(deviceKey) {
    await pause();
    const db = await load();
    const userId = db.devices?.[deviceKey];
    const user = userId ? db.users.find((u) => u.id === userId) : undefined;
    if (!user) throw new AuthError('device_login_invalid');
    delete db.devices![deviceKey];
    const next = randomHex(32);
    db.devices![next] = user.id;
    await save(db);
    return { ...(await openSession(db, user)), deviceKey: next };
  },

  async forgetDevice(deviceKey) {
    const db = await load();
    if (db.devices) delete db.devices[deviceKey];
    await save(db);
  },

  async logout(token) {
    const db = await load();
    db.sessions = db.sessions.filter((s) => s.token !== token);
    await save(db);
  },

  async deleteAccount(token, password) {
    await pause();
    const db = await load();
    const user = userFor(db, token);
    if (user.hash && !safeEqual(await hashPassword(password ?? '', user.salt), user.hash)) {
      throw new AuthError('invalid_credentials');
    }
    db.users = db.users.filter((u) => u.id !== user.id);
    db.sessions = db.sessions.filter((s) => s.userId !== user.id);
    db.businesses = db.businesses.filter((b) => b.ownerId !== user.id);
    db.otps = db.otps.filter((o) => o.email !== user.email);
    db.resets = db.resets.filter((r) => r.email !== user.email);
    await save(db);
  },

  // The demo has no push service; notifications are scheduled on the device instead.
  async registerPushToken() {},
  async unregisterPushToken() {},
};

/** For the other demo services (salon tools) that share this on-device store. */
export const demoStore = {
  load,
  save,
  pause,
  ownerBusiness: async (token: string) => {
    const db = await load();
    const user = userFor(db, token);
    const business = db.businesses.find((b) => b.ownerId === user.id);
    if (!business) throw new AuthError('not_found');
    return { db, user: publicUser(user), business };
  },
  copy,
};
