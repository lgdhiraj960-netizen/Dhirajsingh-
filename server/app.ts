import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction, Express } from 'express';
import dotenv from 'dotenv';
import { DEFAULT_SITE_CONTENT } from '../src/data/defaultSiteContent.ts';
import type { ContactMessage, SiteContent, WhatsappSettings } from '../src/types/site.ts';
import { validateWhatsappInput } from '../src/utils/whatsapp.ts';

dotenv.config();

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT
);

const ROOT_DIR = process.cwd();
const DATA_DIR = IS_SERVERLESS
  ? path.resolve('/tmp', 'portfolio-data')
  : path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const AUTH_FILE = path.resolve(DATA_DIR, 'auth.json');
const CONTENT_FILE = path.resolve(DATA_DIR, 'content.json');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'messages.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface AdminAuthRecord {
  username: string;
  passwordHash: string;
  passwordSalt: string;
  recoveryHash: string;
  recoverySalt: string;
  mustChangeCredentials: boolean;
  updatedAt: string;
}

interface SessionRecord {
  token: string;
  username: string;
  expiresAt: number;
}

interface SupabaseContactRow {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

interface SupabaseSiteStateRow<T = unknown> {
  key: string;
  value: T;
  updated_at?: string;
}

interface SupabaseSessionRow {
  token_hash: string;
  username: string;
  expires_at: string;
}

interface SupabaseAssetRow {
  id: string;
  content_type: string;
  data_base64: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_ASSET_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}\.(png|jpg|webp)$/;

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const sessions = new Map<string, SessionRecord>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function hashSecret(secret: string, salt?: string): { hash: string; salt: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, usedSalt, 64).toString('hex');
  return { hash: derived, salt: usedSalt };
}

function verifySecret(secret: string, expectedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(secret, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function generateRecoveryCode(): string {
  return crypto.randomBytes(8).toString('hex').toUpperCase();
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function getSupabaseConfig(): {
  url: string;
  publishableKey: string;
  serviceRoleKey: string;
} {
  const rawUrl = (process.env.SUPABASE_URL || '').trim();
  const projectId = (process.env.SUPABASE_PROJECT_ID || '').trim();
  const candidate =
    rawUrl ||
    (/^[a-z0-9]{10,40}$/i.test(projectId) ? `https://${projectId}.supabase.co` : '');

  let validatedUrl = '';
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (
        parsed.protocol === 'https:' &&
        !parsed.username &&
        !parsed.password &&
        (parsed.hostname.endsWith('.supabase.co') || parsed.hostname.endsWith('.supabase.in'))
      ) {
        validatedUrl = parsed.origin;
      }
    } catch {
      validatedUrl = '';
    }
  }

  const publishableKey = (
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  const serviceRoleKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();

  return { url: validatedUrl, publishableKey, serviceRoleKey };
}

function buildSupabaseHeaders(
  apiKey: string,
  extra?: Record<string, string>
): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: apiKey,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Opaque sb_publishable_/sb_secret_ keys must only be sent in apikey; legacy eyJ JWTs also use Authorization.
  if (apiKey.startsWith('eyJ') && apiKey.split('.').length === 3) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
}

async function readSiteStateFromSupabase<T>(key: string): Promise<T | null> {
  const sb = getSupabaseConfig();
  if (!sb.url || !sb.serviceRoleKey) return null;
  try {
    const res = await fetch(
      `${sb.url}/rest/v1/site_state?key=eq.${encodeURIComponent(key)}&select=value&limit=1`,
      {
        method: 'GET',
        headers: buildSupabaseHeaders(sb.serviceRoleKey),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as SupabaseSiteStateRow<T>[];
    return rows.length > 0 ? rows[0].value : null;
  } catch {
    return null;
  }
}

async function writeSiteStateToSupabase<T>(key: string, value: T): Promise<boolean> {
  const sb = getSupabaseConfig();
  if (!sb.url || !sb.serviceRoleKey) return false;
  try {
    const res = await fetch(`${sb.url}/rest/v1/site_state?on_conflict=key`, {
      method: 'POST',
      headers: buildSupabaseHeaders(sb.serviceRoleKey, {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({
        key,
        value,
        updated_at: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

function mergeSiteContent(parsed: Partial<SiteContent> | null | undefined): SiteContent {
  if (!parsed) return DEFAULT_SITE_CONTENT;
  return {
    ...DEFAULT_SITE_CONTENT,
    ...parsed,
    branding: { ...DEFAULT_SITE_CONTENT.branding, ...parsed.branding },
    settings: {
      whatsapp: {
        ...DEFAULT_SITE_CONTENT.settings.whatsapp,
        ...parsed.settings?.whatsapp,
      },
    },
    theme: { ...DEFAULT_SITE_CONTENT.theme, ...parsed.theme },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...parsed.hero },
    about: { ...DEFAULT_SITE_CONTENT.about, ...parsed.about },
    skills: { ...DEFAULT_SITE_CONTENT.skills, ...parsed.skills },
    services: { ...DEFAULT_SITE_CONTENT.services, ...parsed.services },
    videos: { ...DEFAULT_SITE_CONTENT.videos, ...parsed.videos },
    gallery: { ...DEFAULT_SITE_CONTENT.gallery, ...parsed.gallery },
    awards: { ...DEFAULT_SITE_CONTENT.awards, ...parsed.awards },
    team: { ...DEFAULT_SITE_CONTENT.team, ...parsed.team },
    testimonials: { ...DEFAULT_SITE_CONTENT.testimonials, ...parsed.testimonials },
    packages: { ...DEFAULT_SITE_CONTENT.packages, ...parsed.packages },
    contact: { ...DEFAULT_SITE_CONTENT.contact, ...parsed.contact },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...parsed.footer },
    sections: { ...DEFAULT_SITE_CONTENT.sections, ...parsed.sections },
  };
}

function readLocalSiteContent(): SiteContent {
  if (!fs.existsSync(CONTENT_FILE)) {
    if (!IS_SERVERLESS) {
      fs.writeFileSync(CONTENT_FILE, JSON.stringify(DEFAULT_SITE_CONTENT, null, 2), 'utf-8');
    }
    return DEFAULT_SITE_CONTENT;
  }
  try {
    const raw = fs.readFileSync(CONTENT_FILE, 'utf-8');
    return mergeSiteContent(JSON.parse(raw) as Partial<SiteContent>);
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

async function readSiteContentAsync(): Promise<SiteContent> {
  const remote = await readSiteStateFromSupabase<Partial<SiteContent>>('site_content');
  if (remote) {
    return mergeSiteContent(remote);
  }
  return readLocalSiteContent();
}

async function writeSiteContentAsync(content: SiteContent): Promise<{ persistedToDb: boolean }> {
  const persistedToDb = await writeSiteStateToSupabase('site_content', content);
  try {
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(content, null, 2), 'utf-8');
  } catch {
    // Ignore local write errors if running read-only serverless without /tmp space
  }
  return { persistedToDb };
}

function readMessages(): ContactMessage[] {
  if (!fs.existsSync(MESSAGES_FILE)) {
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf-8')) as ContactMessage[];
  } catch {
    return [];
  }
}

function writeMessages(messages: ContactMessage[]): void {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf-8');
}

function loadLocalOrEnvAuth(): {
  record: AdminAuthRecord | null;
  initialRecoveryCode?: string;
  fromEnv?: boolean;
} {
  const envUser = (process.env.ADMIN_USERNAME || '').trim();
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  const envReset = (process.env.ADMIN_RESET_KEY || '').trim();

  if (envUser && envPass) {
    const pass = hashSecret(envPass);
    const reset = hashSecret(envReset || generateRecoveryCode());
    return {
      fromEnv: true,
      record: {
        username: envUser,
        passwordHash: pass.hash,
        passwordSalt: pass.salt,
        recoveryHash: reset.hash,
        recoverySalt: reset.salt,
        mustChangeCredentials: false,
        updatedAt: new Date().toISOString(),
      },
    };
  }

  if (fs.existsSync(AUTH_FILE)) {
    try {
      const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
      return { record: JSON.parse(raw) as AdminAuthRecord };
    } catch {
      return { record: null };
    }
  }

  // Only seed temporary 12345678 / 12345678 credentials outside production & serverless
  if (!IS_PRODUCTION && !IS_SERVERLESS) {
    const pass = hashSecret('12345678');
    const recoveryCode = envReset || generateRecoveryCode();
    const rec = hashSecret(recoveryCode);
    const initial: AdminAuthRecord = {
      username: '12345678',
      passwordHash: pass.hash,
      passwordSalt: pass.salt,
      recoveryHash: rec.hash,
      recoverySalt: rec.salt,
      mustChangeCredentials: true,
      updatedAt: new Date().toISOString(),
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return { record: initial, initialRecoveryCode: recoveryCode };
  }

  return { record: null };
}

let authState = loadLocalOrEnvAuth();
let latestRecoveryCodeForDisplay: string | null = authState.initialRecoveryCode || null;

async function getAuthRecordAsync(): Promise<AdminAuthRecord | null> {
  if (authState.fromEnv && authState.record) {
    return authState.record;
  }
  const remote = await readSiteStateFromSupabase<AdminAuthRecord>('admin_auth');
  if (remote && remote.username && remote.passwordHash && remote.passwordSalt) {
    authState = { record: remote };
    return remote;
  }
  return authState.record;
}

async function saveAuthRecordAsync(record: AdminAuthRecord): Promise<void> {
  authState = { record };
  await writeSiteStateToSupabase('admin_auth', record);
  try {
    fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), 'utf-8');
  } catch {
    // Ignore local write failure on serverless
  }
}

function mapSupabaseRowToContactMessage(row: SupabaseContactRow): ContactMessage {
  return {
    id: String(row.id),
    name: String(row.name || ''),
    email: String(row.email || ''),
    phone: String(row.phone || ''),
    subject: String(row.subject || 'General Inquiry'),
    message: String(row.message || ''),
    createdAt: String(row.created_at || new Date().toISOString()),
    status: row.status === 'read' ? 'read' : 'unread',
  };
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function extractTokenFromRequest(req: Request): string {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies.admin_session || '';
}

async function createSessionTokenAsync(username: string): Promise<string> {
  const rawId = crypto.randomBytes(32).toString('hex');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(rawId).digest('hex');
  const token = `${rawId}.${sig}`;
  const expiresAt = Date.now() + 1000 * 60 * 60 * 12;

  sessions.set(token, {
    token,
    username,
    expiresAt,
  });

  const sb = getSupabaseConfig();
  if (sb.url && sb.serviceRoleKey) {
    try {
      await fetch(`${sb.url}/rest/v1/admin_sessions?on_conflict=token_hash`, {
        method: 'POST',
        headers: buildSupabaseHeaders(sb.serviceRoleKey, {
          Prefer: 'resolution=merge-duplicates,return=minimal',
        }),
        body: JSON.stringify({
          token_hash: sha256Hex(token),
          username,
          expires_at: new Date(expiresAt).toISOString(),
        }),
        signal: AbortSignal.timeout(6000),
      });
    } catch {
      // Non-fatal fallback to in-memory sessions
    }
  }

  return token;
}

async function verifySessionFromRequestAsync(req: Request): Promise<SessionRecord | null> {
  const token = extractTokenFromRequest(req);
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(parts[0]).digest('hex');
  const sigBuf = Buffer.from(parts[1], 'utf-8');
  const expBuf = Buffer.from(expectedSig, 'utf-8');

  if (sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf)) {
    const localSession = sessions.get(token);
    if (localSession) {
      if (Date.now() > localSession.expiresAt) {
        sessions.delete(token);
        return null;
      }
      return localSession;
    }
  }

  // Cross-instance serverless lookup via hashed token in Supabase
  const sb = getSupabaseConfig();
  if (sb.url && sb.serviceRoleKey) {
    try {
      const tokenHash = sha256Hex(token);
      const res = await fetch(
        `${sb.url}/rest/v1/admin_sessions?token_hash=eq.${encodeURIComponent(tokenHash)}&select=username,expires_at&limit=1`,
        {
          method: 'GET',
          headers: buildSupabaseHeaders(sb.serviceRoleKey),
          signal: AbortSignal.timeout(6000),
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as SupabaseSessionRow[];
        if (rows.length > 0) {
          const expiresAt = new Date(rows[0].expires_at).getTime();
          if (Date.now() <= expiresAt) {
            const restored: SessionRecord = {
              token,
              username: rows[0].username,
              expiresAt,
            };
            sessions.set(token, restored);
            return restored;
          }
        }
      }
    } catch {
      return null;
    }
  }

  return null;
}

async function revokeSessionAsync(token: string): Promise<void> {
  if (!token) return;
  sessions.delete(token);
  const sb = getSupabaseConfig();
  if (sb.url && sb.serviceRoleKey) {
    try {
      await fetch(
        `${sb.url}/rest/v1/admin_sessions?token_hash=eq.${encodeURIComponent(sha256Hex(token))}`,
        {
          method: 'DELETE',
          headers: buildSupabaseHeaders(sb.serviceRoleKey),
          signal: AbortSignal.timeout(5000),
        }
      );
    } catch {
      // Ignore cleanup errors on logout
    }
  }
}

function isRequestHttps(req: Request): boolean {
  return (
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    (process.env.APP_URL || '').startsWith('https://') ||
    (process.env.URL || '').startsWith('https://')
  );
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps = isRequestHttps(req);
  res.cookie('admin_session', token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    path: '/',
    maxAge: 1000 * 60 * 60 * 12,
  });
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = isRequestHttps(req);
  res.clearCookie('admin_session', {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    path: '/',
  });
}

function checkRateLimit(req: Request, res: Response): boolean {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 15) {
    res.status(429).json({ error: 'Too many authentication attempts. Please wait a few minutes.' });
    return false;
  }
  entry.count += 1;
  return true;
}

function verifyMutationCsrf(req: Request, res: Response, next: NextFunction): void {
  const hasBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
  const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
  if (!hasBearer && !hasCustomHeader) {
    res.status(403).json({ error: 'Missing required request verification header.' });
    return;
  }
  next();
}

async function requireAdminAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const [session, record] = await Promise.all([
    verifySessionFromRequestAsync(req),
    getAuthRecordAsync(),
  ]);
  if (!session || !record) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (record.mustChangeCredentials) {
    res.status(403).json({
      error: 'Please update your initial username and password before accessing admin tools.',
      code: 'CREDENTIALS_CHANGE_REQUIRED',
    });
    return;
  }
  next();
}

function sanitizeUrl(url: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return trimmed;
    }
  } catch {
    if (trimmed.startsWith('#')) return trimmed;
  }
  return '';
}

function syncWhatsappAcrossContent(content: SiteContent, wa: WhatsappSettings): SiteContent {
  const fullNumber = `${wa.countryCode}${wa.phoneNumber}`;
  const digitsOnly = fullNumber.replace(/[^\d]/g, '');
  return {
    ...content,
    settings: {
      ...content.settings,
      whatsapp: wa,
    },
    contact: {
      ...content.contact,
      whatsappNumber: fullNumber,
      whatsappPrefill: wa.defaultMessage,
      socials: content.contact.socials.map((soc) =>
        soc.platform === 'whatsapp'
          ? {
              ...soc,
              handle: fullNumber,
              url: digitsOnly ? `https://wa.me/${digitsOnly}` : soc.url,
            }
          : soc
      ),
    },
  };
}

function sanitizeSiteContent(input: SiteContent): SiteContent {
  const incomingWa = input.settings?.whatsapp || DEFAULT_SITE_CONTENT.settings.whatsapp;
  const checkWa = validateWhatsappInput(incomingWa.countryCode, incomingWa.phoneNumber);
  const cleanWa: WhatsappSettings = {
    countryCode: checkWa.valid
      ? checkWa.cleanCountryCode
      : DEFAULT_SITE_CONTENT.settings.whatsapp.countryCode,
    phoneNumber: checkWa.valid
      ? checkWa.cleanPhoneNumber
      : DEFAULT_SITE_CONTENT.settings.whatsapp.phoneNumber,
    defaultMessage: String(incomingWa.defaultMessage || '').trim().slice(0, 800),
    enabled: incomingWa.enabled !== false,
    visible: incomingWa.visible !== false,
  };

  return syncWhatsappAcrossContent(
    {
      ...input,
      branding: {
        ...input.branding,
        logoImageUrl: sanitizeUrl(input.branding.logoImageUrl),
        cvUrl: sanitizeUrl(input.branding.cvUrl),
      },
      theme: {
        ...input.theme,
        heroBackgroundImage: sanitizeUrl(input.theme.heroBackgroundImage),
      },
      navigation: input.navigation.map((n) => ({
        ...n,
        href: sanitizeUrl(n.href) || '#home',
      })),
      hero: {
        ...input.hero,
        primaryCtaHref: sanitizeUrl(input.hero.primaryCtaHref) || '#about',
        secondaryCtaHref: sanitizeUrl(input.hero.secondaryCtaHref) || '#contact',
        portraitUrl: sanitizeUrl(input.hero.portraitUrl),
      },
      videos: {
        ...input.videos,
        items: input.videos.items.map((v) => ({ ...v, videoUrl: sanitizeUrl(v.videoUrl) })),
      },
      gallery: {
        ...input.gallery,
        items: input.gallery.items.map((g) => ({ ...g, imageUrl: sanitizeUrl(g.imageUrl) })),
      },
      awards: {
        ...input.awards,
        items: input.awards.items.map((a) => ({ ...a, imageUrl: sanitizeUrl(a.imageUrl) })),
      },
      team: {
        ...input.team,
        items: input.team.items.map((m) => ({ ...m, photoUrl: sanitizeUrl(m.photoUrl) })),
      },
      contact: {
        ...input.contact,
        socials: input.contact.socials.map((s) => ({ ...s, url: sanitizeUrl(s.url) })),
      },
    },
    cleanWa
  );
}

export function createApiApp(): Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // Serve locally uploaded images when running persistent Node server
  if (!IS_SERVERLESS) {
    app.use(
      '/uploads',
      express.static(UPLOADS_DIR, {
        fallthrough: false,
        setHeaders: (res) => {
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Cache-Control', 'public, max-age=86400');
        },
      })
    );
  }

  // Serve database-stored uploaded assets (serverless Netlify support)
  app.get('/api/assets/:id', async (req, res) => {
    const id = req.params.id;
    if (!SAFE_ASSET_ID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid asset ID.' });
      return;
    }

    const sb = getSupabaseConfig();
    if (!sb.url || !sb.serviceRoleKey) {
      res.status(404).json({ error: 'Asset not found.' });
      return;
    }

    try {
      const sbRes = await fetch(
        `${sb.url}/rest/v1/site_assets?id=eq.${encodeURIComponent(id)}&select=content_type,data_base64&limit=1`,
        {
          method: 'GET',
          headers: buildSupabaseHeaders(sb.serviceRoleKey),
          signal: AbortSignal.timeout(8000),
        }
      );
      if (!sbRes.ok) {
        res.status(404).json({ error: 'Asset not found.' });
        return;
      }
      const rows = (await sbRes.json()) as SupabaseAssetRow[];
      if (!rows.length) {
        res.status(404).json({ error: 'Asset not found.' });
        return;
      }
      const buf = Buffer.from(rows[0].data_base64, 'base64');
      res.setHeader('Content-Type', rows[0].content_type);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buf);
    } catch {
      res.status(502).json({ error: 'Could not load asset.' });
    }
  });

  // Public site content API
  app.get('/api/site', async (_req, res) => {
    const site = await readSiteContentAsync();
    res.json(site);
  });

  // Public WhatsApp settings API
  app.get('/api/settings/whatsapp', async (_req, res) => {
    const site = await readSiteContentAsync();
    res.json(site.settings.whatsapp);
  });

  // Public contact message submission API (stores in Supabase)
  app.post('/api/contact', async (req, res) => {
    const body = req.body as Partial<ContactMessage>;
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const subject = String(body.subject || 'General Inquiry').trim() || 'General Inquiry';
    const message = String(body.message || '').trim();

    if (name.length < 2 || message.length < 5) {
      res.status(400).json({ error: 'Please provide your name and a brief message.' });
      return;
    }

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneOk = /^[+]?[\d\s()-]{7,18}$/.test(phone);
    if (!emailOk && !phoneOk) {
      res.status(400).json({ error: 'Please provide a valid email address or phone number.' });
      return;
    }

    const sb = getSupabaseConfig();
    if (!sb.url || !sb.publishableKey) {
      res.status(503).json({
        error:
          'Supabase database is not configured yet. Please add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Secrets or Netlify Environment Variables.',
      });
      return;
    }

    const entry: ContactMessage = {
      id: crypto.randomUUID(),
      name: name.slice(0, 120),
      email: email.slice(0, 160),
      phone: phone.slice(0, 40),
      subject: subject.slice(0, 160),
      message: message.slice(0, 3000),
      createdAt: new Date().toISOString(),
      status: 'unread',
    };

    try {
      const sbRes = await fetch(`${sb.url}/rest/v1/contact_messages`, {
        method: 'POST',
        headers: buildSupabaseHeaders(sb.publishableKey, { Prefer: 'return=minimal' }),
        body: JSON.stringify({
          id: entry.id,
          name: entry.name,
          email: entry.email,
          phone: entry.phone,
          subject: entry.subject,
          message: entry.message,
          status: entry.status,
          created_at: entry.createdAt,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!sbRes.ok) {
        console.error('Supabase contact insert failed with HTTP status:', sbRes.status);
        res.status(502).json({
          error:
            'Could not save your inquiry to Supabase. Please ensure the contact_messages table and RLS policy are created, or message via WhatsApp.',
        });
        return;
      }

      res.status(201).json({ ok: true, id: entry.id });
    } catch {
      console.error('Supabase contact insert network failure');
      res.status(502).json({
        error:
          'Unable to reach the database right now. Please try again shortly or connect via WhatsApp.',
      });
    }
  });

  // Auth status check
  app.get('/api/auth/session', async (req, res) => {
    const [session, record] = await Promise.all([
      verifySessionFromRequestAsync(req),
      getAuthRecordAsync(),
    ]);
    if (!record) {
      res.json({
        authenticated: false,
        needsInitialSetup: true,
        mustChangeCredentials: false,
      });
      return;
    }
    if (!session) {
      res.json({
        authenticated: false,
        needsInitialSetup: false,
        mustChangeCredentials: false,
      });
      return;
    }
    res.json({
      authenticated: true,
      username: record.username,
      mustChangeCredentials: record.mustChangeCredentials,
      needsInitialSetup: false,
    });
  });

  // Production / Netlify one-time setup when no env vars & no saved admin_auth exist
  app.post('/api/auth/initial-setup', verifyMutationCsrf, async (req, res) => {
    const existing = await getAuthRecordAsync();
    if (existing) {
      res.status(409).json({ error: 'Admin account is already initialized.' });
      return;
    }
    const { username, password, confirmPassword } = req.body as {
      username?: string;
      password?: string;
      confirmPassword?: string;
    };
    const cleanUser = (username || '').trim();
    const cleanPass = password || '';
    if (cleanUser.length < 4 || cleanPass.length < 8 || cleanPass !== confirmPassword) {
      res.status(400).json({
        error: 'Username must be at least 4 characters and passwords must match (min 8 chars).',
      });
      return;
    }
    const pass = hashSecret(cleanPass);
    const recoveryCode = generateRecoveryCode();
    const rec = hashSecret(recoveryCode);
    const record: AdminAuthRecord = {
      username: cleanUser,
      passwordHash: pass.hash,
      passwordSalt: pass.salt,
      recoveryHash: rec.hash,
      recoverySalt: rec.salt,
      mustChangeCredentials: false,
      updatedAt: new Date().toISOString(),
    };
    await saveAuthRecordAsync(record);
    latestRecoveryCodeForDisplay = recoveryCode;

    const token = await createSessionTokenAsync(record.username);
    setSessionCookie(req, res, token);
    res.json({
      authenticated: true,
      username: record.username,
      mustChangeCredentials: false,
      token,
      recoveryCode,
    });
  });

  // Admin Login
  app.post('/api/auth/login', verifyMutationCsrf, async (req, res) => {
    if (!checkRateLimit(req, res)) return;

    const record = await getAuthRecordAsync();
    if (!record) {
      res.status(400).json({ error: 'Initial admin setup required.', code: 'SETUP_REQUIRED' });
      return;
    }

    const { username, password } = req.body as { username?: string; password?: string };
    const cleanUser = (username || '').trim();
    const cleanPass = password || '';

    const userMatch = cleanUser === record.username;
    const passMatch = verifySecret(cleanPass, record.passwordHash, record.passwordSalt);

    if (!userMatch || !passMatch) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    const token = await createSessionTokenAsync(record.username);
    setSessionCookie(req, res, token);

    res.json({
      authenticated: true,
      username: record.username,
      mustChangeCredentials: record.mustChangeCredentials,
      token,
    });
  });

  // Update Username & Password (mandatory on first login, also available in Security settings)
  app.post('/api/auth/update-credentials', verifyMutationCsrf, async (req, res) => {
    const [session, record] = await Promise.all([
      verifySessionFromRequestAsync(req),
      getAuthRecordAsync(),
    ]);
    if (!session || !record) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { currentPassword, newUsername, newPassword, confirmPassword } = req.body as {
      currentPassword?: string;
      newUsername?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    if (!verifySecret(currentPassword || '', record.passwordHash, record.passwordSalt)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }

    const nextUser = (newUsername || '').trim();
    const nextPass = newPassword || '';

    if (nextUser.length < 4) {
      res.status(400).json({ error: 'New username must be at least 4 characters.' });
      return;
    }
    if (nextPass.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    if (nextPass !== confirmPassword) {
      res.status(400).json({ error: 'Password and confirmation password do not match.' });
      return;
    }
    if (record.mustChangeCredentials && (nextUser === '12345678' || nextPass === '12345678')) {
      res.status(400).json({
        error: 'You must replace both the temporary username and temporary password.',
      });
      return;
    }

    const pass = hashSecret(nextPass);
    const newRecoveryCode = generateRecoveryCode();
    const rec = hashSecret(newRecoveryCode);
    const updated: AdminAuthRecord = {
      username: nextUser,
      passwordHash: pass.hash,
      passwordSalt: pass.salt,
      recoveryHash: rec.hash,
      recoverySalt: rec.salt,
      mustChangeCredentials: false,
      updatedAt: new Date().toISOString(),
    };
    await saveAuthRecordAsync(updated);
    latestRecoveryCodeForDisplay = newRecoveryCode;

    const token = await createSessionTokenAsync(updated.username);
    setSessionCookie(req, res, token);

    res.json({
      ok: true,
      username: updated.username,
      mustChangeCredentials: false,
      token,
      recoveryCode: newRecoveryCode,
    });
  });

  // Password Reset via Recovery Code (or ADMIN_RESET_KEY env var)
  app.post('/api/auth/reset-password', verifyMutationCsrf, async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const record = await getAuthRecordAsync();
    if (!record) {
      res.status(400).json({ error: 'Admin account not initialized.' });
      return;
    }

    const { username, recoveryCode, newPassword, confirmPassword } = req.body as {
      username?: string;
      recoveryCode?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    const cleanUser = (username || '').trim();
    const cleanCode = (recoveryCode || '').trim();
    const nextPass = newPassword || '';

    if (cleanUser !== record.username) {
      res.status(401).json({ error: 'Username or recovery key is invalid.' });
      return;
    }

    const envResetKey = (process.env.ADMIN_RESET_KEY || '').trim();
    const matchesEnv = envResetKey.length > 0 && cleanCode === envResetKey;
    const matchesStored = verifySecret(
      cleanCode.toUpperCase(),
      record.recoveryHash,
      record.recoverySalt
    );

    if (!matchesEnv && !matchesStored) {
      res.status(401).json({ error: 'Username or recovery key is invalid.' });
      return;
    }

    if (nextPass.length < 8 || nextPass !== confirmPassword || nextPass === '12345678') {
      res.status(400).json({
        error:
          'New password must be at least 8 characters, match confirmation, and not be 12345678.',
      });
      return;
    }

    const pass = hashSecret(nextPass);
    const nextRecovery = generateRecoveryCode();
    const rec = hashSecret(nextRecovery);
    const updated: AdminAuthRecord = {
      ...record,
      passwordHash: pass.hash,
      passwordSalt: pass.salt,
      recoveryHash: rec.hash,
      recoverySalt: rec.salt,
      mustChangeCredentials: record.username === '12345678',
      updatedAt: new Date().toISOString(),
    };
    await saveAuthRecordAsync(updated);
    latestRecoveryCodeForDisplay = nextRecovery;

    res.json({
      ok: true,
      recoveryCode: nextRecovery,
    });
  });

  // Get current recovery key once authenticated
  app.get('/api/admin/recovery-code', requireAdminAuth, (_req, res) => {
    res.json({ recoveryCode: latestRecoveryCodeForDisplay });
  });

  // Regenerate recovery key
  app.post('/api/admin/recovery-code', verifyMutationCsrf, requireAdminAuth, async (_req, res) => {
    const record = await getAuthRecordAsync();
    if (!record) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const nextRecovery = generateRecoveryCode();
    const rec = hashSecret(nextRecovery);
    await saveAuthRecordAsync({
      ...record,
      recoveryHash: rec.hash,
      recoverySalt: rec.salt,
      updatedAt: new Date().toISOString(),
    });
    latestRecoveryCodeForDisplay = nextRecovery;
    res.json({ recoveryCode: nextRecovery });
  });

  // Logout
  app.post('/api/auth/logout', verifyMutationCsrf, async (req, res) => {
    const token = extractTokenFromRequest(req);
    await revokeSessionAsync(token);
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Protected CMS Content Update
  app.put('/api/admin/content', verifyMutationCsrf, requireAdminAuth, async (req, res) => {
    const incoming = req.body as SiteContent;
    if (!incoming || !incoming.hero || !incoming.navigation) {
      res.status(400).json({ error: 'Invalid site content payload.' });
      return;
    }
    const sanitized = sanitizeSiteContent(incoming);
    const { persistedToDb } = await writeSiteContentAsync(sanitized);
    if (IS_SERVERLESS && !persistedToDb) {
      res.status(503).json({
        error:
          'Saving CMS edits on Netlify requires SUPABASE_SERVICE_ROLE_KEY in Netlify Environment Variables.',
      });
      return;
    }
    res.json({ ok: true, content: sanitized });
  });

  // Protected Dedicated WhatsApp Settings Update
  app.put(
    '/api/admin/settings/whatsapp',
    verifyMutationCsrf,
    requireAdminAuth,
    async (req, res) => {
      const body = req.body as Partial<WhatsappSettings>;
      const check = validateWhatsappInput(
        String(body.countryCode || ''),
        String(body.phoneNumber || '')
      );
      if (!check.valid) {
        res.status(400).json({ error: check.error || 'Invalid WhatsApp phone number.' });
        return;
      }

      const cleanWa: WhatsappSettings = {
        countryCode: check.cleanCountryCode,
        phoneNumber: check.cleanPhoneNumber,
        defaultMessage: String(body.defaultMessage || '').trim().slice(0, 800),
        enabled: body.enabled !== false,
        visible: body.visible !== false,
      };

      const current = await readSiteContentAsync();
      const updated = syncWhatsappAcrossContent(current, cleanWa);
      const { persistedToDb } = await writeSiteContentAsync(updated);
      if (IS_SERVERLESS && !persistedToDb) {
        res.status(503).json({
          error:
            'Saving WhatsApp settings on Netlify requires SUPABASE_SERVICE_ROLE_KEY in Netlify Environment Variables.',
        });
        return;
      }
      res.json({ ok: true, whatsapp: cleanWa, content: updated });
    }
  );

  // Protected Image Upload (local disk in Node dev, Supabase site_assets on Netlify)
  app.post('/api/admin/upload', verifyMutationCsrf, requireAdminAuth, async (req, res) => {
    const { dataUrl, prefix } = req.body as { dataUrl?: string; prefix?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Missing image data.' });
      return;
    }

    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, and WebP images are supported.' });
      return;
    }

    const mimeSubtype = match[1] === 'jpg' ? 'jpeg' : match[1];
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    const maxBytes = IS_SERVERLESS ? 3 * 1024 * 1024 : 4 * 1024 * 1024;
    if (buffer.length > maxBytes) {
      res.status(400).json({
        error: IS_SERVERLESS
          ? 'Image size must be 3 MB or smaller in serverless deployments.'
          : 'Image size must be 4 MB or smaller.',
      });
      return;
    }

    const safePrefix = String(prefix || 'asset')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 24);
    const filename = `${safePrefix || 'asset'}_${Date.now()}_${crypto
      .randomBytes(4)
      .toString('hex')}.${ext}`;

    if (IS_SERVERLESS) {
      const sb = getSupabaseConfig();
      if (!sb.url || !sb.serviceRoleKey) {
        res.status(503).json({
          error:
            'Uploading images on Netlify requires SUPABASE_SERVICE_ROLE_KEY in Netlify Environment Variables, or you can paste an external HTTPS image URL.',
        });
        return;
      }
      try {
        const sbRes = await fetch(`${sb.url}/rest/v1/site_assets`, {
          method: 'POST',
          headers: buildSupabaseHeaders(sb.serviceRoleKey, { Prefer: 'return=minimal' }),
          body: JSON.stringify({
            id: filename,
            content_type: `image/${mimeSubtype}`,
            data_base64: match[2],
          }),
          signal: AbortSignal.timeout(10000),
        });
        if (!sbRes.ok) {
          res.status(502).json({ error: 'Failed to store uploaded image in Supabase.' });
          return;
        }
        res.json({ url: `/api/assets/${filename}` });
      } catch {
        res.status(502).json({ error: 'Unable to upload image to database right now.' });
      }
      return;
    }

    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }

    fs.writeFileSync(resolved, buffer);
    res.json({ url: `/uploads/${filename}` });
  });

  // Protected Contact Messages Management
  app.get('/api/admin/messages', requireAdminAuth, async (_req, res) => {
    const sb = getSupabaseConfig();
    if (!sb.url || !sb.serviceRoleKey) {
      res.json({
        messages: readMessages(),
        warning: sb.url
          ? 'Add SUPABASE_SERVICE_ROLE_KEY in Environment Variables to view and manage Supabase inquiries inside this Admin Inbox. Public contact form submissions still save directly to Supabase.'
          : 'Configure SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SERVICE_ROLE_KEY in Environment Variables to sync this Admin Inbox with Supabase.',
      });
      return;
    }

    try {
      const sbRes = await fetch(
        `${sb.url}/rest/v1/contact_messages?select=id,name,email,phone,subject,message,status,created_at&order=created_at.desc&limit=200`,
        {
          method: 'GET',
          headers: buildSupabaseHeaders(sb.serviceRoleKey),
          signal: AbortSignal.timeout(10000),
        }
      );

      if (!sbRes.ok) {
        console.error('Supabase admin messages fetch failed with HTTP status:', sbRes.status);
        res.status(502).json({
          error: 'Could not load inquiries from Supabase. Verify table schema and service role key.',
          messages: [],
        });
        return;
      }

      const rows = (await sbRes.json()) as SupabaseContactRow[];
      res.json({ messages: rows.map(mapSupabaseRowToContactMessage) });
    } catch {
      res.status(502).json({ error: 'Unable to reach Supabase right now.', messages: [] });
    }
  });

  app.patch('/api/admin/messages/:id', verifyMutationCsrf, requireAdminAuth, async (req, res) => {
    const id = req.params.id;
    const status = req.body?.status === 'read' ? 'read' : 'unread';
    const sb = getSupabaseConfig();

    if (sb.url && sb.serviceRoleKey) {
      if (!UUID_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid message ID.' });
        return;
      }
      try {
        const sbRes = await fetch(
          `${sb.url}/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`,
          {
            method: 'PATCH',
            headers: buildSupabaseHeaders(sb.serviceRoleKey, { Prefer: 'return=representation' }),
            body: JSON.stringify({ status }),
            signal: AbortSignal.timeout(10000),
          }
        );
        if (!sbRes.ok) {
          res.status(502).json({ error: 'Failed to update message status in Supabase.' });
          return;
        }
        const rows = (await sbRes.json()) as SupabaseContactRow[];
        if (!rows.length) {
          res.status(404).json({ error: 'Message not found.' });
          return;
        }
        res.json({ ok: true, message: mapSupabaseRowToContactMessage(rows[0]) });
      } catch {
        res.status(502).json({ error: 'Unable to reach Supabase right now.' });
      }
      return;
    }

    const messages = readMessages();
    const idx = messages.findIndex((m) => m.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    messages[idx] = { ...messages[idx], status };
    writeMessages(messages);
    res.json({ ok: true, message: messages[idx] });
  });

  app.delete('/api/admin/messages/:id', verifyMutationCsrf, requireAdminAuth, async (req, res) => {
    const id = req.params.id;
    const sb = getSupabaseConfig();

    if (sb.url && sb.serviceRoleKey) {
      if (!UUID_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid message ID.' });
        return;
      }
      try {
        const sbRes = await fetch(
          `${sb.url}/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`,
          {
            method: 'DELETE',
            headers: buildSupabaseHeaders(sb.serviceRoleKey),
            signal: AbortSignal.timeout(10000),
          }
        );
        if (!sbRes.ok) {
          res.status(502).json({ error: 'Failed to delete message from Supabase.' });
          return;
        }
        res.json({ ok: true });
      } catch {
        res.status(502).json({ error: 'Unable to reach Supabase right now.' });
      }
      return;
    }

    const messages = readMessages();
    const filtered = messages.filter((m) => m.id !== id);
    writeMessages(filtered);
    res.json({ ok: true });
  });

  return app;
}
