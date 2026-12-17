import 'dotenv/config';
import crypto from 'crypto';
import dns from 'dns/promises';
import express from 'express';
import fs from 'fs';
import net from 'net';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GenerateVideosOperation, GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildContentIntegratedQuizQuestions,
  buildInstantOfficialDocument,
  buildTopicDiagramSvg,
  CONFIG,
  escapeHtml,
  extractTextbookChaptersFromText,
  generateLocalSmartTutorReply,
  getDefaultFlashcardsForSubject,
  getSyllabusTopicsForClassSubject,
  getTieTextbookChapterContent,
  normalizeClassName,
  normalizeSubjectName,
  OFFICIAL_ATTACHED_TIE_BOOKS,
  parseClassSubjectTopicFromPrompt,
  renderTopicDiagramBlockHtml,
  type LearnedMemoryItem,
  type OfficialDocType,
  type SiteResourceContext,
  type TeacherMetadata,
} from './src/data/curriculumData.ts';
import type { ExtractedTextbookExerciseSeed } from './src/data/extractedTextbookExerciseBank.ts';
import { setLoadedTextbookBank } from './src/data/textbookBankLoader.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
// Trust first reverse proxy hop (Cloud Run / Vercel) for accurate client IP rate limiting
app.set('trust proxy', 1);

function isAllowedCorsOrigin(origin: string | undefined): boolean {
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'elimika.online' ||
      host.endsWith('.elimika.online') ||
      host === 'elimika.co.tz' ||
      host.endsWith('.elimika.co.tz') ||
      host.endsWith('.run.app') ||
      host.endsWith('.ai.studio') ||
      host === 'localhost' ||
      host === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (req.path === '/.well-known/assetlinks.json') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (origin && isAllowedCorsOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: false, limit: '15mb' }));

// ==================== SLIDING-WINDOW DISTRIBUTED-READY RATE LIMITER ====================
interface RateLimitBucket {
  timestamps: number[];
  expiresAt: number;
}
const rateLimitBuckets = new Map<string, RateLimitBucket>();

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
  message?: string;
}): express.RequestHandler {
  const { windowMs, maxRequests, keyPrefix, message } = options;
  return (req, res, next) => {
    const now = Date.now();
    // Periodic cleanup of expired buckets to bound memory
    if (rateLimitBuckets.size > 5000) {
      for (const [k, v] of rateLimitBuckets.entries()) {
        if (now > v.expiresAt) rateLimitBuckets.delete(k);
      }
    }

    const clientKey = `${keyPrefix}:${getClientIp(req)}`;
    const existing = rateLimitBuckets.get(clientKey);
    const windowStart = now - windowMs;
    const validTimestamps = existing
      ? existing.timestamps.filter((ts) => ts > windowStart)
      : [];

    if (validTimestamps.length >= maxRequests) {
      const oldestInWindow = validTimestamps[0] || now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldestInWindow + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('X-RateLimit-Reset', String(Math.ceil((oldestInWindow + windowMs) / 1000)));
      return res.status(429).json({
        error:
          message ||
          `Too many requests. Please wait ${retryAfterSeconds} seconds before trying again.`,
        retryAfterSeconds,
      });
    }

    validTimestamps.push(now);
    rateLimitBuckets.set(clientKey, {
      timestamps: validTimestamps,
      expiresAt: now + windowMs,
    });

    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - validTimestamps.length)));
    next();
  };
}

const adminLoginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
  keyPrefix: 'admin-login',
  message: 'Too many administrator login attempts. Please wait 15 minutes.',
});

const aiStandardRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,
  keyPrefix: 'ai-standard',
  message: 'AI tutor rate limit reached (30 requests/minute). Please wait a moment.',
});

const aiExtractRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 10,
  keyPrefix: 'ai-extract',
  message: 'Textbook extraction rate limit reached (10 requests/minute). Please wait a moment.',
});

const videoGenerationRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  maxRequests: 5,
  keyPrefix: 'ai-video',
  message: 'Video generation rate limit reached (5 videos per 10 minutes).',
});

const challengeMutationRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 20,
  keyPrefix: 'challenge-mutate',
  message: 'Challenge submission rate limit reached. Please wait a minute.',
});

const publicProxyRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 40,
  keyPrefix: 'public-proxy',
  message: 'Download/sync rate limit reached. Please wait a moment.',
});

const classroomGamesRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 40,
  keyPrefix: 'classroom-games',
  message: 'Classroom games rate limit reached. Please wait a moment.',
});

const wrongWayRoomsRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 120,
  keyPrefix: 'wrong-way-rooms',
  message: 'Live match rate limit reached. Please wait a moment.',
});

// ==================== OUTBOUND URL / SSRF PROTECTION ====================
function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase();
  if (net.isIPv4(normalized)) {
    return isPrivateOrReservedIpv4(normalized);
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::1' || normalized === '::') return true;
    if (normalized.startsWith('::ffff:')) {
      const mapped = normalized.slice(7);
      return net.isIPv4(mapped) ? isPrivateOrReservedIpv4(mapped) : true;
    }
    if (/^(fc|fd|fe[89ab]|ff)/i.test(normalized)) return true; // ULA, link-local, multicast
    return false;
  }
  return true;
}

async function validateSafeExternalHttpsUrl(rawUrl: string): Promise<URL | null> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (parsed.port && parsed.port !== '443') return null;

  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return null;
  }

  if (net.isIP(host)) {
    return isPrivateOrReservedIp(host) ? null : parsed;
  }

  try {
    const records = await dns.lookup(host, { all: true, verbatim: true });
    if (!records || records.length === 0) return null;
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

// ==================== SERVER-SIDE ADMINISTRATOR AUTHENTICATION ====================
const ADMIN_OWNER_EMAIL = 'mohamedshabani751@gmail.com';
const ALLOWED_GOOGLE_TOKEN_AUDIENCES = new Set(
  [
    'strong-forklift-rw2pc',
    '112096319693-57fvrpqm94sv9mt8v7cdk54a14ac8uoe.apps.googleusercontent.com',
    (process.env.GOOGLE_OAUTH_CLIENT_ID || '').trim(),
  ].filter(Boolean)
);
const COMPROMISED_LEGACY_PINS = new Set(['elimika4045']);
const ADMIN_SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const ADMIN_HMAC_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');
const revokedAdminJtis = new Set<string>();

interface AdminTokenPayload {
  sub: string;
  role: 'admin';
  iat: number;
  exp: number;
  jti: string;
}

function issueAdminSessionToken(identity: string): { token: string; expiresAt: number } {
  const now = Date.now();
  const expiresAt = now + ADMIN_SESSION_TTL_MS;
  const payload: AdminTokenPayload = {
    sub: identity,
    role: 'admin',
    iat: now,
    exp: expiresAt,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', ADMIN_HMAC_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return {
    token: `${payloadB64}.${signature}`,
    expiresAt,
  };
}

function verifyAdminSessionToken(rawToken: string | undefined | null): AdminTokenPayload | null {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const parts = rawToken.trim().split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', ADMIN_HMAC_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as AdminTokenPayload;
    if (
      parsed.role !== 'admin' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp ||
      !parsed.jti ||
      revokedAdminJtis.has(parsed.jti)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractAdminTokenFromReq(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookieHeader = req.headers.cookie;
  if (typeof cookieHeader === 'string') {
    const cookies = cookieHeader.split(';');
    for (const c of cookies) {
      const [name, ...rest] = c.trim().split('=');
      if (name === 'elimika_admin_session') {
        return decodeURIComponent(rest.join('='));
      }
    }
  }
  return null;
}

const requireAdminAuth: express.RequestHandler = (req, res, next) => {
  const token = extractAdminTokenFromReq(req);
  const verified = verifyAdminSessionToken(token);
  if (!verified) {
    return res.status(401).json({
      error: 'Unauthorized: Valid administrator session required.',
    });
  }
  next();
};

app.post('/api/admin/login', adminLoginRateLimiter, async (req, res) => {
  const { passphrase, idToken } = (req.body || {}) as {
    passphrase?: string;
    idToken?: string;
  };

  if (typeof passphrase === 'string' && COMPROMISED_LEGACY_PINS.has(passphrase.trim().toLowerCase())) {
    return res.status(401).json({
      error: 'Compromised legacy PIN has been revoked. Use your rotated server passphrase or administrator Google account.',
    });
  }

  let verifiedIdentity: string | null = null;

  // Method 1: Verify server-only ADMIN_SECRET_PASSPHRASE via constant-time comparison
  if (typeof passphrase === 'string' && passphrase.trim().length > 0) {
    const configuredSecret = (process.env.ADMIN_SECRET_PASSPHRASE || '').trim();
    if (
      configuredSecret.length >= 8 &&
      !COMPROMISED_LEGACY_PINS.has(configuredSecret.toLowerCase())
    ) {
      const candidateHash = crypto.createHash('sha256').update(passphrase.trim()).digest();
      const secretHash = crypto.createHash('sha256').update(configuredSecret).digest();
      if (crypto.timingSafeEqual(candidateHash, secretHash)) {
        verifiedIdentity = 'admin:passphrase';
      }
    }
  }

  // Method 2: Verify Google OAuth2 / Firebase ID token for mohamedshabani751@gmail.com
  if (!verifiedIdentity && typeof idToken === 'string' && idToken.trim().length > 20) {
    try {
      const tokenRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken.trim())}`
      );
      if (tokenRes.ok) {
        const info = (await tokenRes.json()) as {
          email?: string;
          email_verified?: string | boolean;
          aud?: string;
        };
        const isEmailVerified = info.email_verified === true || info.email_verified === 'true';
        const isValidAudience =
          typeof info.aud === 'string' && ALLOWED_GOOGLE_TOKEN_AUDIENCES.has(info.aud.trim());
        if (
          info.email &&
          info.email.toLowerCase() === ADMIN_OWNER_EMAIL &&
          isEmailVerified &&
          isValidAudience
        ) {
          verifiedIdentity = info.email.toLowerCase();
        }
      }
    } catch {
      // verification failed
    }
  }

  if (!verifiedIdentity) {
    return res.status(401).json({
      error:
        'Invalid administrator credentials. Configure ADMIN_SECRET_PASSPHRASE in server secrets or sign in as the verified owner.',
    });
  }

  const { token, expiresAt } = issueAdminSessionToken(verifiedIdentity);
  const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `elimika_admin_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=7200${secureFlag}`
  );
  return res.json({
    ok: true,
    token,
    expiresAt,
  });
});

app.get('/api/admin/session', (req, res) => {
  const token = extractAdminTokenFromReq(req);
  const verified = verifyAdminSessionToken(token);
  if (!verified) {
    return res.json({ authenticated: false, expiresAt: null });
  }
  return res.json({ authenticated: true, expiresAt: verified.exp });
});

app.post('/api/admin/logout', (req, res) => {
  const token = extractAdminTokenFromReq(req);
  const verified = verifyAdminSessionToken(token);
  if (verified?.jti) {
    revokedAdminJtis.add(verified.jti);
  }
  res.setHeader(
    'Set-Cookie',
    'elimika_admin_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'
  );
  return res.json({ ok: true });
});

function getGenAIClient(): GoogleGenAI | null {
  // Never read VITE_GEMINI_API_KEY so secret keys are never exposed in client bundles
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 8) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const GEMINI_FALLBACK_MODELS = [
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-flash-latest',
] as const;
const modelCooldownUntil = new Map<string, number>();

// ==================== HIGH-CONCURRENCY MULTI-USER CACHE & DEDUPLICATION ====================
interface CacheRecord<T> {
  value: T;
  expiresAt: number;
}
const MAX_CACHE_ENTRIES = 600;
const DEFAULT_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes
const responseCache = new Map<string, CacheRecord<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();

function getCachedValue<T>(key: string): T | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCachedValue<T>(key: string, value: T, ttlMs = DEFAULT_CACHE_TTL_MS): void {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) responseCache.delete(oldestKey);
  }
  responseCache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

async function withHighTrafficDedupe<T>(
  cacheKey: string,
  worker: () => Promise<T>,
  shouldCache?: (res: T) => boolean,
  ttlMs = DEFAULT_CACHE_TTL_MS
): Promise<T> {
  const cached = getCachedValue<T>(cacheKey);
  if (cached !== null) {
    return cached;
  }

  const existingInflight = inflightRequests.get(cacheKey) as Promise<T> | undefined;
  if (existingInflight) {
    return existingInflight;
  }

  const promise = (async () => {
    try {
      const result = await worker();
      if (!shouldCache || shouldCache(result)) {
        setCachedValue(cacheKey, result, ttlMs);
      }
      return result;
    } finally {
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
}

function withPromiseTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function generateContentWithQuotaFallback(
  ai: GoogleGenAI,
  params: {
    contents: unknown;
    config?: Record<string, unknown>;
    useGoogleSearch?: boolean;
    enableThinking?: boolean;
    timeoutMs?: number;
  }
): Promise<string | null> {
  const totalModels = GEMINI_FALLBACK_MODELS.length;
  const primaryTimeoutMs = params.timeoutMs || 16000;
  const now = Date.now();

  for (let idx = 0; idx < totalModels; idx++) {
    const modelName = GEMINI_FALLBACK_MODELS[idx];
    const cooldown = modelCooldownUntil.get(modelName) || 0;
    if (now < cooldown) {
      continue;
    }
    try {
      const baseConfig: Record<string, unknown> = { ...(params.config || {}) };
      delete baseConfig.temperature;
      if (modelName === 'gemini-3.1-flash-lite') {
        baseConfig.thinkingConfig = {
          thinkingLevel: ThinkingLevel.MINIMAL,
        };
      } else if (modelName.startsWith('gemini-3')) {
        baseConfig.thinkingConfig = {
          thinkingLevel: ThinkingLevel.LOW,
        };
      }

      const configWithTools =
        params.useGoogleSearch && !baseConfig.responseMimeType
          ? { ...baseConfig, tools: [{ googleSearch: {} }] }
          : baseConfig;

      const response = await withPromiseTimeout(
        ai.models.generateContent({
          model: modelName,
          contents: params.contents as never,
          config: configWithTools as never,
        }),
        primaryTimeoutMs
      );

      let text = response.text?.trim();
      if (text) {
        const chunks = (
          response.candidates?.[0] as {
            groundingMetadata?: {
              groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
            };
          }
        )?.groundingMetadata?.groundingChunks;

        if (Array.isArray(chunks) && chunks.length > 0) {
          const webSources = chunks
            .map((c) => c.web)
            .filter((w): w is { uri: string; title?: string } => Boolean(w && w.uri))
            .slice(0, 3);
          if (webSources.length > 0) {
            const sourceLines = webSources
              .map((w) => `• ${w.title || 'Google Curriculum Source'} (${w.uri})`)
              .join('\n');
            text += `\n\n**🌐 Google Search Grounding Sources:**\n${sourceLines}`;
          }
        }
        return text;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('quota')
      ) {
        const isDailyQuota =
          msg.includes('PerDay') || msg.includes('free_tier_requests') || msg.includes('limit: 20');
        modelCooldownUntil.set(
          modelName,
          Date.now() + (isDailyQuota ? 2 * 60 * 60 * 1000 : 60 * 1000)
        );
        continue;
      }
      if (msg.includes('503') || msg.includes('high demand') || msg.includes('UNAVAILABLE') || msg.includes('Timeout')) {
        modelCooldownUntil.set(modelName, Date.now() + 5 * 60 * 1000);
        continue;
      }
      if (msg.includes('404') || msg.includes('not found')) {
        modelCooldownUntil.set(modelName, Date.now() + 30 * 60 * 1000);
        continue;
      }
    }
  }
  return null;
}

// Proxy endpoint for Google Sheets CSV so client can sync reliably
app.get('/api/sheets/:sheetId', publicProxyRateLimiter, async (req, res) => {
  const sheetId = String(req.params.sheetId || '').trim();
  if (!/^[a-zA-Z0-9_-]{10,120}$/.test(sheetId)) {
    return res.status(400).json({ error: 'Invalid Google Sheet ID format' });
  }
  const endpoints = [
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv`,
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/export?format=csv`,
  ];

  for (const url of endpoints) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (response.ok) {
        const text = await response.text();
        if (
          text &&
          text.length > 20 &&
          !/<!doctype\s+html|<html\b|<head\b/i.test(text.slice(0, 300))
        ) {
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          return res.send(text);
        }
      }
    } catch {
      // try next endpoint
    }
  }
  res.status(502).json({ error: 'Unable to fetch Google Sheet CSV' });
});

// ==================== ATTACHED TEXTBOOKS & PAST PAPERS STORE + GOOGLE DRIVE PDF READER ====================
interface AttachedResourceServerItem {
  id: string;
  title: string;
  form: string;
  subject: string;
  year: string;
  category: string;
  paperUrl: string | null;
  answersUrl: string | null;
  isBook: boolean;
  isSyllabus: boolean;
  customContent?: string;
  attachedFileMimeType?: string;
  attachedFileBase64?: string;
  attachedFileName?: string;
  isUserAttached?: boolean;
  createdAt: string;
}

const serverAttachedResources = new Map<string, AttachedResourceServerItem>();
const drivePdfCache = new Map<string, { mimeType: string; base64Data: string; fetchedAt: number }>();
const driveExtractedPagesCache = new Map<string, { pages: string[]; totalPages: number; fetchedAt: number }>();

const LEGACY_AISTUDIO_PDF_DRIVE_MAP: Record<string, string> = {
  'ADDITIONAL_BOOK_3-elimika.online_71df8e17.pdf': '1o6_JCDYRIwDcMrXLlNtD-YJqNi-BFC1m',
  'FORM_THREE_TIE_MATHEMATICS-elimika.online_da6faf57.pdf': '1euVsPlxlXUYLdkX7ajEk7FjMRDgVNO8j',
  'Additional_Mathematics_Form_Two_elimika.online_21d0053d.pdf': '1GlOxsR4aMBoQBPxDpqWQ0H4aRwlbn_I1',
  'Basic_Mathematics_F2_elimika.online_65ef9876.pdf': '1yhx10LAspqFck81xdn56WcPsnH_JbLzI',
  'MATHEMATICS_F1_-_Elimuzone.com_0e32bcd9.pdf': '1g0lE1PZAyD1wjQP_EyjzUJow39caujxn',
};

function extractDriveFileIdFromUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) return null;
  for (const [fileName, driveId] of Object.entries(LEGACY_AISTUDIO_PDF_DRIVE_MAP)) {
    if (rawUrl.includes(fileName)) return driveId;
  }
  if (!rawUrl.includes('drive.google.com')) return null;
  const match = rawUrl.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || rawUrl.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

async function extractBase64PdfText(base64Data?: string, queryText = ''): Promise<string> {
  if (!base64Data) return '';
  try {
    const uint8 = new Uint8Array(Buffer.from(base64Data, 'base64'));
    if (uint8.byteLength < 100 || Buffer.from(uint8.slice(0, 5)).toString('ascii') !== '%PDF-') {
      return '';
    }
    const { getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(uint8);
    const maxPagesToScan = Math.min(pdf.numPages, 60);
    const pages: string[] = [];
    for (let p = 1; p <= maxPagesToScan; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const text = (content.items as Array<{ str?: string }>)
        .map((i) => i.str || '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (text.length > 20) {
        pages.push(`[Page ${p}] ${text}`);
      }
    }
    if (pages.length === 0) return '';
    const tocPages = pages.slice(0, 5);
    const queryWords = (queryText || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    let matchedPages: string[] = [];
    if (queryWords.length > 0 && pages.length > 5) {
      matchedPages = pages
        .slice(5)
        .map((pageText) => {
          const lowerPage = pageText.toLowerCase();
          const score = queryWords.reduce((acc, w) => acc + (lowerPage.includes(w) ? 3 : 0), 0);
          return { pageText, score };
        })
        .filter((s) => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
        .map((s) => s.pageText);
    }
    return [...tocPages, ...matchedPages].join('\n\n').slice(0, 9500);
  } catch {
    return '';
  }
}

function stripScannerWatermarks(rawText: string): string {
  return rawText
    .replace(/FOR\s+MORE\s+VISIT\s*[;:]?\s*https?:\/\/[^\s]+/gi, '')
    .replace(/https?:\/\/(?:www\.)?elimika\.online[^\s]*/gi, '')
    .replace(/\bCS\s*CamScanner\b/gi, '')
    .replace(/\bScanned\s+with\s+CamScanner\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const HEAVY_SCANNED_TEXTBOOK_DRIVE_IDS = new Set<string>(
  Object.values(LEGACY_AISTUDIO_PDF_DRIVE_MAP)
);

async function fetchGoogleDriveInlinePdf(
  rawUrl?: string | null
): Promise<{ mimeType: string; base64Data: string } | null> {
  const driveId = extractDriveFileIdFromUrl(rawUrl);
  if (!driveId || HEAVY_SCANNED_TEXTBOOK_DRIVE_IDS.has(driveId)) return null;

  const cached = drivePdfCache.get(driveId);
  if (cached && Date.now() - cached.fetchedAt < 60 * 60 * 1000) {
    return { mimeType: cached.mimeType, base64Data: cached.base64Data };
  }

  const MAX_PDF_BYTES = 8 * 1024 * 1024;
  const candidateUrls = [
    `https://drive.usercontent.google.com/download?id=${encodeURIComponent(driveId)}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}&confirm=t`,
  ];

  for (const dlUrl of candidateUrls) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 18000);
      let res = await fetch(dlUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: controller.signal,
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        const html = await res.text();
        const uuidMatch = html.match(/name="uuid"\s+value="([^"]+)"/i);
        if (uuidMatch && uuidMatch[1]) {
          const confirmUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(driveId)}&export=download&confirm=t&uuid=${encodeURIComponent(uuidMatch[1])}`;
          res = await fetch(confirmUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: controller.signal,
          });
        } else {
          clearTimeout(timer);
          continue;
        }
      }
      const contentLen = Number(res.headers.get('content-length') || '0');
      if (!res.ok || contentLen > MAX_PDF_BYTES) {
        clearTimeout(timer);
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      clearTimeout(timer);
      if (buf.byteLength < 100 || buf.byteLength > MAX_PDF_BYTES) continue;
      if (buf.slice(0, 5).toString('ascii') !== '%PDF-') continue;
      const mimeType = 'application/pdf';
      const base64Data = buf.toString('base64');
      drivePdfCache.set(driveId, { mimeType, base64Data, fetchedAt: Date.now() });
      return { mimeType, base64Data };
    } catch {
      // try next URL
    }
  }
  return null;
}

async function extractGoogleDrivePdfText(
  rawUrl?: string | null,
  queryText = ''
): Promise<string> {
  const driveId = extractDriveFileIdFromUrl(rawUrl);
  if (!driveId) return '';

  let cachedDoc = driveExtractedPagesCache.get(driveId);
  if (!cachedDoc || Date.now() - cachedDoc.fetchedAt > 2 * 60 * 60 * 1000) {
    const inlinePdf = await fetchGoogleDriveInlinePdf(rawUrl);
    if (!inlinePdf) {
      return '';
    }
    try {
      const uint8 = new Uint8Array(Buffer.from(inlinePdf.base64Data, 'base64'));
      const { getDocumentProxy } = await import('unpdf');
      const pdf = await getDocumentProxy(uint8);
      const maxPagesToScan = Math.min(pdf.numPages, 35);
      const pages: string[] = [];
      for (let p = 1; p <= maxPagesToScan; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const rawPageText = (content.items as Array<{ str?: string }>)
          .map((i) => i.str || '')
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        const cleanedPageText = stripScannerWatermarks(rawPageText);
        // Ignore pages that only contain a short scanner watermark (scanned image pages)
        if (cleanedPageText.length >= 45) {
          pages.push(`[Page ${p}] ${cleanedPageText}`);
        }
      }
      cachedDoc = { pages, totalPages: pdf.numPages, fetchedAt: Date.now() };
      driveExtractedPagesCache.set(driveId, cachedDoc);
    } catch {
      return '';
    }
  }

  if (!cachedDoc || cachedDoc.pages.length === 0) return '';

  // For past examination papers (typically <= 20 pages), return all pages so Section A, Section B, and Section C are all included
  if (cachedDoc.totalPages <= 20) {
    return cachedDoc.pages.join('\n\n').slice(0, 14000);
  }

  const tocPages = cachedDoc.pages.slice(0, 6);
  const queryWords = (queryText || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !['what', 'explain', 'give', 'from', 'with', 'book', 'tie', 'question', 'questions', 'chapter', 'topic'].includes(w));

  let matchedPages: string[] = [];
  if (queryWords.length > 0 && cachedDoc.pages.length > 6) {
    const scored = cachedDoc.pages.slice(6).map((pageText) => {
      const lowerPage = pageText.toLowerCase();
      let score = 0;
      for (const w of queryWords) {
        if (lowerPage.includes(w)) score += 3;
      }
      return { pageText, score };
    });
    matchedPages = scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((s) => s.pageText);
  }

  const combined = [...tocPages, ...matchedPages].join('\n\n');
  return combined.slice(0, 12000);
}

app.get('/api/attached-resources', (_req, res) => {
  const items = Array.from(serverAttachedResources.values()).map((r) => ({
    ...r,
    // Omit heavy base64 from list payload to keep catalog fast
    attachedFileBase64: undefined,
  }));
  res.json({ resources: items });
});

app.post('/api/attached-resources', requireAdminAuth, async (req, res) => {
  const body = (req.body || {}) as Partial<AttachedResourceServerItem>;
  const title = String(body.title || '').trim().slice(0, 300);
  const form = String(body.form || 'Form 4').trim().slice(0, 60);
  const subject = String(body.subject || 'Basic Mathematics').trim().slice(0, 120);
  if (!title) {
    return res.status(400).json({ error: 'Resource title is required' });
  }
  if (body.attachedFileBase64 && String(body.attachedFileBase64).length > 14_000_000) {
    return res.status(400).json({ error: 'Attached file exceeds maximum size (10 MB).' });
  }
  const category = String(body.category || 'NECTA').trim().slice(0, 80);
  const catLower = `${category} ${title}`.toLowerCase();
  const isSyllabus = Boolean(body.isSyllabus || catLower.includes('syllabus') || catLower.includes('muhtasari'));
  const isBook =
    !isSyllabus &&
    Boolean(
      body.isBook ||
        catLower.includes('book') ||
        catLower.includes('kitabu') ||
        catLower.includes('textbook') ||
        catLower.includes('tie')
    );

  let extractedFromUpload = '';
  if (body.attachedFileBase64 && (body.attachedFileMimeType || '').includes('pdf')) {
    extractedFromUpload = await extractBase64PdfText(body.attachedFileBase64, `${form} ${subject} ${title}`);
  }

  const combinedCustomContent = [body.customContent || '', extractedFromUpload].filter(Boolean).join('\n\n').trim();

  const id = body.id || `attached-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const item: AttachedResourceServerItem = {
    id,
    title,
    form,
    subject,
    year: String(body.year || new Date().getFullYear().toString()).trim().slice(0, 20),
    category: isSyllabus ? 'TIE Syllabus' : isBook ? 'TIE Book' : category,
    paperUrl: body.paperUrl || null,
    answersUrl: body.answersUrl || null,
    isBook,
    isSyllabus,
    customContent: combinedCustomContent,
    attachedFileMimeType: body.attachedFileMimeType,
    attachedFileBase64: body.attachedFileBase64,
    attachedFileName: body.attachedFileName,
    isUserAttached: true,
    createdAt: new Date().toISOString().split('T')[0],
  };
  serverAttachedResources.set(id, item);

  // If this uploaded resource is a Textbook, automatically extract & store questions in serverQuestionBank
  if (isBook) {
    void extractAndStoreQuestionsIntoServerBank({
      cls: form,
      subject,
      topic: 'ALL',
      bookTitle: title,
      customContent: combinedCustomContent,
      paperUrl: body.paperUrl || undefined,
      attachedFileBase64: body.attachedFileBase64,
      count: 20,
    }).catch(() => {});
  }

  return res.json({
    resource: {
      ...item,
      attachedFileBase64: undefined,
    },
  });
});

app.delete('/api/attached-resources/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  serverAttachedResources.delete(id);
  return res.json({ deleted: true, id });
});

// ==================== PERSISTENT TEXTBOOK QUESTION BANK STORE & EXTRACTOR ====================
interface ServerStoredTextbookQuestion {
  id: string;
  signature: string;
  cls: string;
  subject: string;
  topic: string;
  subTopic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  hint: string;
  explanation: string;
  sourceBookTitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  createdAt: string;
}

const QUESTION_BANK_FILE_PATH = path.join(os.tmpdir(), 'elimika-question-bank-v8.json');
const serverQuestionBank = new Map<string, ServerStoredTextbookQuestion>();
const builtinSeedIds = new Set<string>();
let isQuestionBankSeeded = false;
let questionBankSeedPromise: Promise<void> | null = null;

function computeServerQuestionSignature(questionText: string): string {
  return String(questionText || '')
    .toLowerCase()
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .slice(0, 140);
}

function loadServerQuestionBankFromDisk(): void {
  const legacyF1BasicMathTopics = [
    'numbers i',
    'chapter 3: fractions',
    'decimals and percentages',
    'metric units',
    'chapter 6: approximations',
    'introduction to geometry',
    'chapter 8: algebra',
    'numbers ii',
    'ratios, profit',
    'chapter 11: coordinate geometry',
    'perimeters and areas',
  ];
  try {
    if (fs.existsSync(QUESTION_BANK_FILE_PATH)) {
      const raw = fs.readFileSync(QUESTION_BANK_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (item && typeof item.question === 'string' && Array.isArray(item.options) && item.options.length >= 4) {
            const clsLower = String(item.cls || '').toLowerCase().trim();
            const subLower = String(item.subject || '').toLowerCase().trim();
            const topicLower = String(item.topic || '').toLowerCase();
            const idStr = String(item.id || '');
            const idLower = idStr.toLowerCase();
            // Skip any built-in seed item on disk so code updates to FULL_EXTRACTED_TEXTBOOK_BANK always take precedence
            if (
              builtinSeedIds.has(idStr) ||
              idLower.includes('-bank-ch') ||
              idLower.startsWith('addmath-') ||
              idLower.startsWith('bmath-') ||
              idLower.startsWith('cs-f1-')
            ) {
              continue;
            }
            if (
              clsLower === 'form 1' &&
              subLower.includes('basic math') &&
              legacyF1BasicMathTopics.some((legacy) => topicLower.includes(legacy))
            ) {
              continue;
            }
            const sig = item.signature || computeServerQuestionSignature(item.question);
            const key = `${clsLower}__${subLower}__${sig}`;
            serverQuestionBank.set(key, {
              ...item,
              signature: sig,
              options: [
                String(item.options[0]),
                String(item.options[1]),
                String(item.options[2]),
                String(item.options[3]),
              ],
            });
          }
        }
      }
    }
  } catch {
    // ignore read error
  }
}

function saveServerQuestionBankToDisk(): void {
  try {
    const dir = path.dirname(QUESTION_BANK_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const allItems = Array.from(serverQuestionBank.values()).slice(-2500);
    fs.writeFileSync(QUESTION_BANK_FILE_PATH, JSON.stringify(allItems, null, 2), 'utf-8');
  } catch {
    // ignore write error
  }
}

function seedBuiltinExtractedBankOnServer(bank: ExtractedTextbookExerciseSeed[]): void {
  for (const seed of bank) {
    builtinSeedIds.add(seed.id);
    const sig = computeServerQuestionSignature(seed.question);
    const key = `${seed.cls.toLowerCase()}__${seed.subject.toLowerCase()}__${sig}`;
    serverQuestionBank.set(key, {
      id: seed.id,
      signature: sig,
      cls: seed.cls,
      subject: seed.subject,
      topic: seed.topic,
      subTopic: seed.subTopic,
      question: seed.question,
      options: [seed.options[0], seed.options[1], seed.options[2], seed.options[3]],
      correctIndex: seed.correctIndex,
      hint: seed.hint,
      explanation: seed.explanation,
      sourceBookTitle: `${seed.textbookTitle} — ${seed.exerciseRef}`,
      difficulty: 'Medium',
      createdAt: '2026-10-30',
    });
  }
}

async function ensureServerQuestionBankSeeded(): Promise<void> {
  if (isQuestionBankSeeded) return;
  if (!questionBankSeedPromise) {
    questionBankSeedPromise = import('./src/data/extractedTextbookExerciseBank.ts')
      .then(({ FULL_EXTRACTED_TEXTBOOK_BANK }) => {
        setLoadedTextbookBank(FULL_EXTRACTED_TEXTBOOK_BANK);
        seedBuiltinExtractedBankOnServer(FULL_EXTRACTED_TEXTBOOK_BANK);
        loadServerQuestionBankFromDisk();
        isQuestionBankSeeded = true;
      })
      .catch((err) => {
        questionBankSeedPromise = null;
        console.error('Failed to lazy-load textbook question bank:', err);
      });
  }
  await questionBankSeedPromise;
}

function doesServerSubjectMatchStrict(itemSub: string, targetSub: string): boolean {
  const a = String(itemSub || '').toLowerCase().trim();
  const b = String(targetSub || '').toLowerCase().trim();
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.includes('additional math') || b.includes('additional math')) {
    return a.includes('additional math') && b.includes('additional math');
  }
  if (a.includes('advanced math') || b.includes('advanced math') || a.includes('bam') || b.includes('bam')) {
    return (a.includes('advanced math') || a.includes('bam')) && (b.includes('advanced math') || b.includes('bam'));
  }
  if (a.includes('mathematics') || b.includes('mathematics') || a.includes('hisabati') || b.includes('hisabati')) {
    return (
      (a.includes('basic math') || a === 'mathematics' || a.includes('hisabati')) &&
      (b.includes('basic math') || b === 'mathematics' || b.includes('hisabati'))
    );
  }
  if (
    a.includes('computer') ||
    a.includes('information and computer') ||
    a === 'ics' ||
    a === 'ict' ||
    b.includes('computer') ||
    b.includes('information and computer') ||
    b === 'ics' ||
    b === 'ict'
  ) {
    return (
      (a.includes('computer') || a.includes('information and computer') || a === 'ics' || a === 'ict') &&
      (b.includes('computer') || b.includes('information and computer') || b === 'ics' || b === 'ict')
    );
  }
  return a.includes(b) || b.includes(a);
}

async function getServerStoredQuestions(cls?: string, subject?: string): Promise<ServerStoredTextbookQuestion[]> {
  await ensureServerQuestionBankSeeded();
  const all = Array.from(serverQuestionBank.values());
  return all.filter((q) => {
    if (cls && q.cls.toLowerCase().trim() !== cls.toLowerCase().trim()) return false;
    if (subject && !doesServerSubjectMatchStrict(q.subject, subject)) return false;
    return true;
  });
}

function buildDeterministicTextbookQuestionsForBank(
  cls: string,
  subject: string,
  topic: string,
  bookTitle: string,
  targetCount: number,
  excludeSigs: Set<string>
): ServerStoredTextbookQuestion[] {
  const chapters = getSyllabusTopicsForClassSubject(cls, subject);
  const effectiveChapters =
    topic && topic !== 'ALL'
      ? [topic, ...chapters.filter((c) => c !== topic)]
      : chapters.length > 0
      ? chapters
      : ['Chapter 1: Core Competence'];

  const results: ServerStoredTextbookQuestion[] = [];
  const subLower = subject.toLowerCase();
  const isAddMath = subLower.includes('additional math');
  const isBasicMath = !isAddMath && (subLower.includes('math') || subLower.includes('hisabati'));
  const formMatch = cls.match(/Form\s*([1-6])/i);
  const formNum = formMatch ? Number(formMatch[1]) : 1;

  // First pull from built-in content-integrated textbook questions across every chapter
  for (const ch of effectiveChapters) {
    if (results.length >= targetCount) break;
    const chapterQns = buildContentIntegratedQuizQuestions(cls, subject, ch, undefined, undefined, 'BOOK');
    for (const cq of chapterQns) {
      if (results.length >= targetCount) break;
      const sig = computeServerQuestionSignature(cq.question);
      if (!sig || excludeSigs.has(sig) || results.some((r) => r.signature === sig)) continue;
      if (!Array.isArray(cq.options) || cq.options.length < 4) continue;
      results.push({
        id: `tb-${Date.now()}-${results.length}`,
        signature: sig,
        cls,
        subject,
        topic: cq.topic || ch,
        subTopic: cq.subTopic || ch,
        question: cq.question,
        options: [cq.options[0], cq.options[1], cq.options[2], cq.options[3]],
        correctIndex: cq.correctIndex ?? 0,
        hint: `Apply the ${cls} ${subject} formula from ${ch}.`,
        explanation: cq.explanation || 'Step-by-step TIE textbook solution.',
        sourceBookTitle: bookTitle || cq.sourceRef || `Official TIE ${cls} ${subject} Student's Book`,
        difficulty: results.length % 3 === 0 ? 'Easy' : results.length % 3 === 1 ? 'Medium' : 'Hard',
        createdAt: new Date().toISOString().split('T')[0],
      });
    }
  }

  return results;
}

async function extractAndStoreQuestionsIntoServerBank(params: {
  cls: string;
  subject: string;
  topic?: string;
  bookTitle?: string;
  customContent?: string;
  paperUrl?: string;
  attachedFileBase64?: string;
  count?: number;
}): Promise<{
  addedCount: number;
  totalStoredForSubject: number;
  extractedQuestions: ServerStoredTextbookQuestion[];
}> {
  const cls = (params.cls || 'Form 1').trim();
  const subject = (params.subject || 'Basic Mathematics').trim();
  const topic = (params.topic || 'ALL').trim();
  const targetCount = Math.min(40, Math.max(5, Number(params.count) || 25));
  const tbInfo = getTieTextbookChapterContent(cls, subject, topic !== 'ALL' ? topic : '');
  const bookTitle = (params.bookTitle || tbInfo.bookTitle || `Official TIE ${cls} ${subject} Student's Book`).trim();

  let extractedPdfText = '';
  if (params.attachedFileBase64) {
    extractedPdfText = await Promise.race([
      extractBase64PdfText(params.attachedFileBase64, `${cls} ${subject} ${topic}`),
      new Promise<string>((resolve) => setTimeout(() => resolve(''), 8000)),
    ]);
  }
  if (!extractedPdfText && params.paperUrl) {
    extractedPdfText = await Promise.race([
      extractGoogleDrivePdfText(params.paperUrl, `${cls} ${subject} ${topic}`),
      new Promise<string>((resolve) => setTimeout(() => resolve(''), 8000)),
    ]);
  }

  const syllabusTopics = getSyllabusTopicsForClassSubject(cls, subject);
  const combinedSourceText = [
    params.customContent || '',
    extractedPdfText,
    `Official TIE Textbook: ${bookTitle}`,
    `Chapters: ${syllabusTopics.join('; ')}`,
    tbInfo.chapterSummaryMarkdown || '',
    tbInfo.chapterDeepNotes || '',
  ]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 11000);

  const existingForSubject = await getServerStoredQuestions(cls, subject);
  const existingSignatures = new Set(existingForSubject.map((q) => q.signature));

  const newlyExtracted: ServerStoredTextbookQuestion[] = [];
  const ai = getGenAIClient();

  if (ai) {
    try {
      const existingPreview = existingForSubject
        .slice(-20)
        .map((q) => `- ${q.question.slice(0, 90)}`)
        .join('\n');

      const promptText = `Extract and generate ${targetCount} distinct, authentic competence-based textbook exercises and problems for Tanzanian ${cls} ${subject} from the textbook "${bookTitle}"${topic && topic !== 'ALL' ? ` focusing on "${topic}"` : ` covering all chapters (${syllabusTopics.join(', ')})`}.

TEXTBOOK CONTENT & EXERCISES SOURCE:
${combinedSourceText}

${existingPreview ? `DO NOT REPEAT ANY OF THESE ALREADY-STORED QUESTIONS:\n${existingPreview}\n` : ''}
CRITICAL RULES:
1. Every question MUST be strictly at ${cls} ${subject} curriculum level (never mix Basic Mathematics with Additional Mathematics).
2. Format all mathematical formulas, fractions (\\frac{a}{b}), roots (\\sqrt{x}), exponents (x^2), sets, matrices, derivatives, and integrals inside $...$ inline LaTeX delimiters.
3. Provide 4 distinct options, correctIndex (0 to 3), a helpful "hint", a step-by-step worked "explanation", the chapter "topic", and "subTopic".`;

      const jsonText = await generateContentWithQuotaFallback(ai, {
        contents: promptText,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                correctIndex: { type: Type.INTEGER },
                hint: { type: Type.STRING },
                explanation: { type: Type.STRING },
                topic: { type: Type.STRING },
                subTopic: { type: Type.STRING },
              },
              required: ['question', 'options', 'correctIndex', 'explanation', 'topic'],
            },
          },
        },
        enableThinking: false,
      });

      if (jsonText) {
        const parsed = JSON.parse(jsonText);
        if (Array.isArray(parsed)) {
          for (const raw of parsed) {
            if (!raw || typeof raw.question !== 'string' || !Array.isArray(raw.options) || raw.options.length < 4) {
              continue;
            }
            const sig = computeServerQuestionSignature(raw.question);
            if (!sig || existingSignatures.has(sig) || newlyExtracted.some((n) => n.signature === sig)) {
              continue;
            }
            newlyExtracted.push({
              id: `tb-ai-${Date.now()}-${newlyExtracted.length}`,
              signature: sig,
              cls,
              subject,
              topic: raw.topic || (topic !== 'ALL' ? topic : syllabusTopics[0] || 'Chapter 1'),
              subTopic: raw.subTopic || raw.topic || 'Textbook Exercise',
              question: raw.question,
              options: [
                String(raw.options[0]),
                String(raw.options[1]),
                String(raw.options[2]),
                String(raw.options[3]),
              ],
              correctIndex:
                typeof raw.correctIndex === 'number' && raw.correctIndex >= 0 && raw.correctIndex <= 3
                  ? raw.correctIndex
                  : 0,
              hint: raw.hint || `Use the ${cls} ${subject} formula from ${bookTitle}.`,
              explanation: raw.explanation || 'Step-by-step TIE textbook solution.',
              sourceBookTitle: bookTitle,
              difficulty: newlyExtracted.length % 3 === 0 ? 'Easy' : newlyExtracted.length % 3 === 1 ? 'Medium' : 'Hard',
              createdAt: new Date().toISOString().split('T')[0],
            });
          }
        }
      }
    } catch {
      // Fall back to deterministic textbook extractor below
    }
  }

  if (newlyExtracted.length < targetCount) {
    const combinedExcludes = new Set([
      ...Array.from(existingSignatures),
      ...newlyExtracted.map((n) => n.signature),
    ]);
    const deterministicBatch = buildDeterministicTextbookQuestionsForBank(
      cls,
      subject,
      topic,
      bookTitle,
      targetCount - newlyExtracted.length,
      combinedExcludes
    );
    newlyExtracted.push(...deterministicBatch);
  }

  let addedCount = 0;
  for (const item of newlyExtracted) {
    const key = `${item.cls.toLowerCase()}__${item.subject.toLowerCase()}__${item.signature}`;
    if (!serverQuestionBank.has(key)) {
      serverQuestionBank.set(key, item);
      addedCount++;
    }
  }

  if (addedCount > 0) {
    saveServerQuestionBankToDisk();
  }

  const updatedForSubject = await getServerStoredQuestions(cls, subject);
  return {
    addedCount,
    totalStoredForSubject: updatedForSubject.length,
    extractedQuestions: newlyExtracted,
  };
}

// Get stored textbook questions from server bank
app.get('/api/question-bank', async (req, res) => {
  const cls = req.query.cls ? String(req.query.cls) : undefined;
  const subject = req.query.subject ? String(req.query.subject) : undefined;
  const questions = await getServerStoredQuestions(cls, subject);
  return res.json({
    questions,
    totalCount: questions.length,
  });
});

// Upload Textbook PDF / Drive Link / Text & Extract Questions into Persistent Question Bank
app.post('/api/question-bank/extract', aiExtractRateLimiter, async (req, res) => {
  try {
    const {
      cls = 'Form 1',
      subject = 'Basic Mathematics',
      topic = 'ALL',
      bookTitle,
      customContent,
      paperUrl,
      attachedFileBase64,
      attachedFileName,
      count = 25,
    } = (req.body || {}) as {
      cls?: string;
      subject?: string;
      topic?: string;
      bookTitle?: string;
      customContent?: string;
      paperUrl?: string;
      attachedFileBase64?: string;
      attachedFileName?: string;
      count?: number;
    };

    if (typeof customContent === 'string' && customContent.length > 100_000) {
      return res.status(400).json({ error: 'Custom content exceeds maximum length (100,000 characters).' });
    }
    if (typeof attachedFileBase64 === 'string' && attachedFileBase64.length > 14_000_000) {
      return res.status(400).json({ error: 'Attached file exceeds maximum size (10 MB).' });
    }

    // Only register global textbook in serverAttachedResources if caller has a valid admin session
    const isAdminCaller = Boolean(verifyAdminSessionToken(extractAdminTokenFromReq(req)));
    if (
      isAdminCaller &&
      (attachedFileBase64 || paperUrl || (customContent && customContent.trim().length > 40))
    ) {
      const resTitle =
        (bookTitle || '').trim() ||
        `Official TIE ${cls} ${subject} Student's Textbook`;
      const resId = `tb-upload-${cls.toLowerCase().replace(/\s+/g, '')}-${subject.toLowerCase().replace(/\s+/g, '')}`;
      serverAttachedResources.set(resId, {
        id: resId,
        title: resTitle,
        form: cls,
        subject,
        year: new Date().getFullYear().toString(),
        category: 'TIE Book',
        paperUrl: paperUrl || null,
        answersUrl: null,
        isBook: true,
        isSyllabus: false,
        customContent: customContent || '',
        attachedFileMimeType: attachedFileBase64 ? 'application/pdf' : undefined,
        attachedFileBase64,
        attachedFileName,
        isUserAttached: true,
        createdAt: new Date().toISOString().split('T')[0],
      });
    }

    const result = await extractAndStoreQuestionsIntoServerBank({
      cls: String(cls).slice(0, 60),
      subject: String(subject).slice(0, 120),
      topic: String(topic).slice(0, 200),
      bookTitle: bookTitle ? String(bookTitle).slice(0, 300) : undefined,
      customContent,
      paperUrl,
      attachedFileBase64,
      count: Math.min(35, Math.max(1, Number(count) || 25)),
    });

    return res.json({
      addedCount: result.addedCount,
      totalStoredForSubject: result.totalStoredForSubject,
      extractedQuestions: result.extractedQuestions,
      questions: result.extractedQuestions,
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to extract textbook questions',
    });
  }
});

// Extract Chapters / Table of Contents from Attached Textbook PDF
app.post('/api/moha/extract-book-chapters', aiStandardRateLimiter, async (req, res) => {
  try {
    const {
      paperUrl = '',
      cls = 'Form 2',
      subject = 'Basic Mathematics',
      customContent = '',
    } = (req.body || {}) as {
      paperUrl?: string;
      cls?: string;
      subject?: string;
      customContent?: string;
    };

    const baseTopics = getSyllabusTopicsForClassSubject(cls, subject);
    const rawText = String(customContent || '').slice(0, 100_000);

    const extracted = rawText ? extractTextbookChaptersFromText(rawText) : [];
    const merged =
      extracted.length > 0
        ? [
            ...extracted,
            ...baseTopics.filter(
              (bt) => !extracted.some((ex) => ex.toLowerCase() === bt.toLowerCase())
            ),
          ]
        : baseTopics;

    return res.json({ chapters: merged, extractedCount: extracted.length });
  } catch {
    return res.json({ chapters: [], extractedCount: 0 });
  }
});

const ALLOWED_AI_ATTACHMENT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/csv',
]);

// Moha AI Chat & Multimodal Textbook / Past Paper Solver Endpoint
app.post('/api/moha/chat', aiStandardRateLimiter, async (req, res) => {
  const {
    prompt,
    cls = 'Form 3',
    subject = 'Basic Mathematics',
    image,
    history = [],
    learnedMemory = [],
    siteResources,
    systemPromptContext = '',
  } = (req.body || {}) as {
    prompt?: string;
    cls?: string;
    subject?: string;
    image?: { mimeType: string; base64Data: string; fileName?: string } | null;
    history?: Array<{ id?: string; role: 'user' | 'ai'; text: string }>;
    learnedMemory?: LearnedMemoryItem[];
    siteResources?: SiteResourceContext;
    systemPromptContext?: string;
  };

  if (prompt !== undefined && typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Invalid prompt format: expected string.' });
  }
  if (typeof prompt === 'string' && prompt.length > 4000) {
    return res.status(400).json({
      error: 'Prompt exceeds maximum allowed length (4,000 characters). Please shorten your question.',
    });
  }
  if (image && typeof image === 'object') {
    const mime = String(image.mimeType || '').toLowerCase().trim();
    if (!ALLOWED_AI_ATTACHMENT_MIME_TYPES.has(mime)) {
      return res.status(400).json({
        error: 'Unsupported attachment MIME type. Allowed types: JPEG, PNG, WebP, GIF, PDF, TXT, CSV.',
      });
    }
    if (typeof image.base64Data === 'string' && image.base64Data.length > 14_000_000) {
      return res.status(400).json({
        error: 'Attachment exceeds maximum allowed size (10 MB).',
      });
    }
  }

  const sanitizedHistory = Array.isArray(history)
    ? history.slice(-10).map((h) => ({
        id: h?.id ? String(h.id).slice(0, 60) : undefined,
        role: (h?.role === 'user' ? 'user' : 'ai') as 'user' | 'ai',
        text: String(h?.text || '').slice(0, 3000),
      }))
    : [];

  const sanitizedLearnedMemory: LearnedMemoryItem[] = Array.isArray(learnedMemory)
    ? learnedMemory.slice(0, 20).map((item) => ({
        cls: String(item?.cls || cls || 'Form 3').slice(0, 60),
        subject: String(item?.subject || subject || 'Basic Mathematics').slice(0, 120),
        topic: String(item?.topic || '').slice(0, 200),
        content: String(item?.content || '').slice(0, 2000),
        timestamp: String(item?.timestamp || '').slice(0, 60),
      }))
    : [];

  const userPrompt = (prompt || 'Solve this question step-by-step and show the NECTA Marking Scheme.').trim();

  // Check if user is explicitly querying a learned item first
  const lower = userPrompt.toLowerCase();
  for (const item of sanitizedLearnedMemory) {
    const itemTopicLower = (item.topic || '').trim().toLowerCase();
    if (!itemTopicLower) continue;
    const topicWords = itemTopicLower.split(/\s+/).filter((w) => w.length >= 3);
    if (
      lower === itemTopicLower ||
      lower.includes(itemTopicLower) ||
      (topicWords.length > 0 && topicWords.every((w) => lower.includes(w)))
    ) {
      return res.json({
        reply: `🧠 **From Custom Teacher Memory — ${item.topic}:**\n\n${item.content}\n\n*(Saved on ${item.timestamp})*`,
        source: 'memory',
      });
    }
  }

  // Parse any specific Class, Subject, or Topic mentioned in the user's prompt
  const parsedTarget = parseClassSubjectTopicFromPrompt(userPrompt, cls, subject);
  // If user explicitly asked for a specific class/subject in prompt, honor it; otherwise use pinned resource class/subject
  const effectiveCls = parsedTarget.matchedFromPrompt
    ? parsedTarget.cls
    : siteResources?.focusedResource?.form || parsedTarget.cls;
  const effectiveSubject = parsedTarget.matchedFromPrompt
    ? parsedTarget.subject
    : siteResources?.focusedResource?.subject || parsedTarget.subject;
  const effectiveTopic = parsedTarget.topic;
  const effectiveSubTopic = parsedTarget.subTopic;

  const isQuizRequest =
    /\b(quiz|questions|maswali|test me|exercise|practice)\b/i.test(userPrompt);

  const ai = getGenAIClient();
  const syllabusTopics = getSyllabusTopicsForClassSubject(effectiveCls, effectiveSubject);
  const textbookChapterInfo = getTieTextbookChapterContent(
    effectiveCls,
    effectiveSubject,
    userPrompt,
    siteResources
  );
  const learnedContext =
    sanitizedLearnedMemory.length > 0
      ? `\n\nTeacher/Student Custom Learned Memory:\n${sanitizedLearnedMemory
          .slice(0, 20)
          .map((m) => `- ${m.topic} (${m.cls} ${m.subject}): ${m.content}`)
          .join('\n')}`
      : '';

  const focusedRes = siteResources?.focusedResource;
  const isFocusedPastPaper = Boolean(
    focusedRes &&
      !focusedRes.isBook &&
      !focusedRes.isSyllabus &&
      !/\b(book|kitabu|textbook|syllabus|muhtasari)\b/i.test(`${focusedRes.category} ${focusedRes.title}`)
  );
  const serverStoredFocused = focusedRes?.id ? serverAttachedResources.get(focusedRes.id) : undefined;
  const primaryBookForSubject = siteResources?.books?.find((b) => b.paperUrl) || siteResources?.books?.[0];

  // Only extract remote Google Drive PDF when a specific Past Examination Paper is explicitly pinned
  const pdfUrlToExtract =
    isFocusedPastPaper && focusedRes && focusedRes.id && focusedRes.id !== 'ALL'
      ? focusedRes.paperUrl || focusedRes.answersUrl || null
      : null;

  const extractedPdfText = pdfUrlToExtract
    ? await Promise.race([
        extractGoogleDrivePdfText(pdfUrlToExtract, `${effectiveTopic} ${userPrompt}`),
        new Promise<string>((resolve) => setTimeout(() => resolve(''), 2000)),
      ])
    : '';

  const extractedInlinePdfText =
    image?.base64Data && (image.mimeType || '').includes('pdf')
      ? await extractBase64PdfText(image.base64Data, `${effectiveTopic} ${userPrompt}`)
      : serverStoredFocused?.attachedFileBase64 && (serverStoredFocused.attachedFileMimeType || '').includes('pdf')
      ? await extractBase64PdfText(serverStoredFocused.attachedFileBase64, `${effectiveTopic} ${userPrompt}`)
      : '';

  const userAskedForChaptersOrSyllabus =
    /\b(chapters|table of contents|syllabus|topics in|show me the official tie textbook chapters)\b/i.test(
      userPrompt
    );

  const mergedCustomContent = [
    systemPromptContext,
    focusedRes?.customContent,
    serverStoredFocused?.customContent,
    !isFocusedPastPaper ? primaryBookForSubject?.customContent : '',
    extractedInlinePdfText,
    extractedPdfText,
    userAskedForChaptersOrSyllabus ? textbookChapterInfo.chapterSummaryMarkdown : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const enrichedSiteResources: SiteResourceContext | undefined = siteResources
    ? {
        ...siteResources,
        focusedResource: siteResources.focusedResource
          ? {
              ...siteResources.focusedResource,
              customContent: [
                siteResources.focusedResource.customContent,
                serverStoredFocused?.customContent,
                extractedInlinePdfText,
                extractedPdfText,
              ]
                .filter(Boolean)
                .join('\n\n'),
            }
          : null,
      }
    : undefined;

  const focusedResourceBlock =
    isFocusedPastPaper && focusedRes
      ? `\n\n=== PINNED PAST EXAMINATION PAPER ===
- Document Title: "${focusedRes.title}"
- Category: ${focusedRes.category} | Class: ${focusedRes.form} | Subject: ${focusedRes.subject} | Year: ${focusedRes.year}
${
  mergedCustomContent.trim()
    ? `- Extracted Paper Content:\n${mergedCustomContent.slice(0, 12000)}`
    : ''
}
=== END OF PINNED RESOURCE ===`
      : mergedCustomContent.trim()
      ? `\n\n=== CURRICULUM CONTEXT (${effectiveCls} ${effectiveSubject}) ===\n${mergedCustomContent.slice(0, 6000)}`
      : '';

  const topicQuizQuestions = isQuizRequest
    ? buildContentIntegratedQuizQuestions(
        effectiveCls,
        effectiveSubject,
        effectiveTopic,
        enrichedSiteResources,
        effectiveSubTopic
      )
    : undefined;

  if (ai) {
    try {
      let activeInlineFile: { mimeType: string; base64Data: string } | null =
        image && image.base64Data && image.mimeType
          ? { mimeType: image.mimeType, base64Data: image.base64Data }
          : null;

      if (
        !activeInlineFile &&
        serverStoredFocused?.attachedFileBase64 &&
        serverStoredFocused?.attachedFileMimeType &&
        serverStoredFocused.attachedFileBase64.length < 15_000_000
      ) {
        activeInlineFile = {
          mimeType: serverStoredFocused.attachedFileMimeType,
          base64Data: serverStoredFocused.attachedFileBase64,
        };
      }

      const needsWebGrounding = /\b(search the web|google search|latest news|current events)\b/i.test(
        userPrompt
      );

      const chatCacheKey =
        sanitizedHistory.length <= 2 && !activeInlineFile
          ? `chat:v14:${effectiveCls}:${effectiveSubject}:${isFocusedPastPaper ? focusedRes?.id : 'DIRECT'}:${userPrompt.toLowerCase().slice(0, 220)}`
          : '';

      const runChatGeneration = async () => {
        const systemInstruction = isFocusedPastPaper
          ? `You are Moha AI, an expert NECTA Examination Solver & Academic Tutor on Elimika.
Active Examination Paper: "${focusedRes?.title}" (${effectiveCls} ${effectiveSubject} · ${focusedRes?.category} ${focusedRes?.year}).
${focusedResourceBlock}${learnedContext}

CRITICAL RULES:
1. ANSWER THE USER'S EXACT REQUEST: Solve the specific question(s) requested by the user step-by-step.
2. CLEAR STEP-BY-STEP SOLUTIONS: Show clear step-by-step working/points and state the **Final Answer**.
3. DIAGRAMS ONLY WHEN RELEVANT: Only include an inline \`<svg viewBox="0 0 600 230" ...>\` if a question specifically requires a diagram, graph, circuit, or geometric figure. Never label diagrams "Figure 1.1".
4. MATHJAX: Format all mathematical and scientific equations inside $...$ (inline) or $$...$$ (display).`
          : `You are Moha AI, a highly intelligent, direct, and accurate Academic Tutor & Problem Solver on Elimika with full mastery of all subjects (Mathematics, Physics, Chemistry, Biology, Geography, History, Civics, Kiswahili, English, Literature, Book-Keeping, Commerce, Economics, Computer Science) under the Tanzanian TIE & NECTA Competence-Based Curriculum.
Current Workspace Context: ${effectiveCls} • ${effectiveSubject}.
${focusedResourceBlock}${learnedContext}

CRITICAL RULES FOR ANSWERING:
1. ANSWER THE USER'S EXACT QUESTION DIRECTLY: Read what the user is asking and answer THAT exact question immediately and accurately. NEVER ignore the user's question to output a generic textbook chapter list or unrelated topic summary.
2. LANGUAGE ADAPTATION: If the user asks in Kiswahili or asks a Kiswahili subject question, answer in fluent Kiswahili Sanifu. Otherwise, answer in clear English.
3. STEP-BY-STEP CLARITY:
   - For STEM calculations (Math, Physics, Chemistry): state the formula, substitute values step-by-step, and highlight the **Final Answer** with correct units.
   - For Arts, Humanities & Languages (History, Civics, Geography, English, Literature, Kiswahili): provide well-explained NECTA competence-based points with concrete Tanzanian/African examples (or clear grammar/literary analysis).
4. DIAGRAMS ONLY WHEN ASKED OR NECESSARY: Do NOT include an \`<svg>\` diagram on normal text/essay/grammar/history/calculation questions unless the user asks to draw/sketch/illustrate a diagram or the question specifically requires a geometric figure, graph, circuit, or lab apparatus. If you draw an SVG diagram, give it a specific title for that exact question—NEVER title it "Figure 1.1".
5. MATHJAX: Format mathematical and scientific equations inside $...$ (inline) or $$...$$ (display).`;

        const recentHistoryParts = sanitizedHistory
          .filter((h) => !h.text.includes('official-tie-doc') && h.id !== 'msg-welcome')
          .slice(-4)
          .map((h) => `${h.role === 'user' ? 'User' : 'Moha AI'}: ${h.text.replace(/<!--DIAGRAM_START-->[\s\S]*?<!--DIAGRAM_END-->/g, '').slice(0, 600)}`)
          .join('\n\n');

        const fullPromptText = isFocusedPastPaper
          ? `Examination Paper: "${focusedRes?.title}" (${effectiveCls} ${effectiveSubject} ${focusedRes?.year}).\nUser Request: ${userPrompt}`
          : recentHistoryParts
          ? `Recent Conversation:\n${recentHistoryParts}\n\nUser's New Question (Answer this exact question directly): ${userPrompt}`
          : `User's Question (Answer this exact question directly): ${userPrompt}`;

        if (activeInlineFile && activeInlineFile.base64Data && activeInlineFile.mimeType) {
          const imageSolverInstruction = `IMPORTANT MULTIMODAL EXAM/QUESTION PHOTO INSTRUCTION:
The user has attached an image or document containing examination or textbook question(s).
1. Carefully read and transcribe EVERY question and sub-question ((a), (b), (c), (i), (ii), (iii), tables, diagrams, etc.) visible in the attached image.
2. Solve EVERY visible question and sub-part completely, step-by-step, showing all formulas, substitutions, intermediate calculations, and the **Final Answer** for each part.
3. NEVER output generic syllabus notes or unrelated chapter examples—solve the exact questions printed in the attached photo!\n\n${fullPromptText}`;

          const multimodalRes = await generateContentWithQuotaFallback(ai, {
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType: activeInlineFile.mimeType,
                    data: activeInlineFile.base64Data,
                  },
                },
                { text: imageSolverInstruction },
              ],
            },
            config: {
              systemInstruction,
            },
            useGoogleSearch: false,
            enableThinking: false,
            timeoutMs: 28000,
          });
          if (multimodalRes) return multimodalRes;
        }

        return generateContentWithQuotaFallback(ai, {
          contents: fullPromptText,
          config: {
            systemInstruction,
          },
          useGoogleSearch: needsWebGrounding,
          enableThinking: false,
          timeoutMs: 16000,
        });
      };

      const rawGenerationPromise = chatCacheKey
        ? withHighTrafficDedupe(
            chatCacheKey,
            runChatGeneration,
            (val) => Boolean(val && val.length > 0)
          )
        : runChatGeneration();

      const outerTimeoutMs = activeInlineFile ? 30000 : 18000;
      const replyText = await Promise.race([
        rawGenerationPromise,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), outerTimeoutMs)),
      ]);

      if (replyText && replyText.length > 0) {
        let cleanedReply = replyText.replace(
          /```(?:xml|svg|html)?\s*(<svg\b[\s\S]*?<\/svg>)\s*```/gi,
          '$1'
        );

        if (/<svg\b/i.test(cleanedReply) && !/<\/svg\s*>/i.test(cleanedReply)) {
          cleanedReply = cleanedReply
            .replace(/```(?:xml|svg|html)?\s*<svg\b[\s\S]*$/i, '')
            .replace(/<svg\b[\s\S]*$/i, '')
            .trim();
        }

        // Only append a fallback diagram if the user EXPLICITLY asked to draw/sketch a diagram and Gemini didn't include an <svg>
        const explicitlyAskedForDiagram =
          /\b(draw|chora|sketch|diagram\s+of|show\s+a\s+diagram|illustrate\s+with\s+a\s+diagram|table\s+and\s+an\s+interactive\s+diagram)\b/i.test(
            userPrompt
          );

        const finalReply =
          explicitlyAskedForDiagram && !cleanedReply.includes('<!--DIAGRAM_START-->') && !cleanedReply.includes('<svg')
            ? `${cleanedReply}\n\n<!--DIAGRAM_START-->${renderTopicDiagramBlockHtml(
                effectiveCls,
                effectiveSubject,
                textbookChapterInfo.matchedChapter || effectiveTopic,
                effectiveSubTopic || effectiveTopic
              )}<!--DIAGRAM_END-->`
            : cleanedReply;

        const extractedBookChapters = extractTextbookChaptersFromText(
          `${extractedPdfText}\n${extractedInlinePdfText}`
        );

        return res.json({
          reply: finalReply,
          source: 'gemini',
          parsedTarget,
          quizQuestions: topicQuizQuestions,
          extractedBookChapters,
        });
      }
    } catch {
      // Fallback to built-in curriculum engine below
    }
  }

  // Fallback to built-in curriculum engine (which generates distinct topic-, class-, and resource-specific answers!)
  const fallbackReply = generateLocalSmartTutorReply(
    userPrompt,
    effectiveCls,
    effectiveSubject,
    sanitizedLearnedMemory,
    enrichedSiteResources,
    sanitizedHistory
  );
  return res.json({
    reply: fallbackReply,
    source: 'local',
    parsedTarget,
    quizQuestions: topicQuizQuestions,
  });
});

const ALLOWED_DOC_TYPES = new Set<OfficialDocType>([
  'lessonplan',
  'schemeofwork',
  'exampaper',
  'blueprint',
  'markingscheme',
  'lessonnotes',
  'logbook',
]);

// Moha AI Official TIE / PO-RALG / NECTA Document & Lesson Notes Generator Endpoint
app.post('/api/moha/generate-doc', aiStandardRateLimiter, async (req, res) => {
  const { type, meta } = (req.body || {}) as {
    type?: OfficialDocType;
    meta?: TeacherMetadata;
  };

  if (!type || !ALLOWED_DOC_TYPES.has(type) || !meta || typeof meta !== 'object') {
    return res.status(400).json({ error: 'Invalid document generation request payload.' });
  }

  const tbInfo = getTieTextbookChapterContent(
    String(meta.cls || 'Form 3').slice(0, 60),
    String(meta.subject || 'Basic Mathematics').slice(0, 120),
    `${String(meta.topic || '').slice(0, 200)} ${String(meta.subTopic || '').slice(0, 200)}`,
    meta.siteResources
  );

  const resourceSummary = meta.siteResources
    ? `Attached Textbook: "${tbInfo.bookTitle}" (Matched Chapter: ${tbInfo.matchedChapter}; Sub-topics: ${tbInfo.subTopicsList.join(', ')}${tbInfo.attachedExcerpt ? `; Excerpt: ${tbInfo.attachedExcerpt.slice(0, 1500)}` : ''}). Uploaded Website Books: ${(meta.siteResources.books || []).map((b) => b.title).join(', ')}. Uploaded Syllabuses: ${(meta.siteResources.syllabuses || []).map((s) => s.title).join(', ')}. Uploaded Past Papers: ${(meta.siteResources.papers || []).map((p) => `${p.title} (${p.year})`).join(', ')}.`
    : `Attached Textbook: "${tbInfo.bookTitle}" (Matched Chapter: ${tbInfo.matchedChapter}; Sub-topics: ${tbInfo.subTopicsList.join(', ')}).`;

  const ai = getGenAIClient();
  if (ai && (type === 'lessonplan' || type === 'markingscheme' || type === 'lessonnotes')) {
    try {
      if (type === 'lessonplan') {
        const jsonText = await generateContentWithQuotaFallback(ai, {
          contents: `Create specific, curriculum-authentic Tanzanian TIE 4-stage lesson plan activities for Class: ${meta.cls}, Subject: ${meta.subject}, Main Topic: ${meta.topic}, Sub-Topic: ${meta.subTopic}, Present Students: ${meta.presTotal}. Strictly follow the attached textbook contents: ${resourceSummary}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                mainCompetence: { type: Type.STRING },
                specificCompetence: { type: Type.STRING },
                introTeacher: { type: Type.STRING },
                introStudent: { type: Type.STRING },
                compTeacher: { type: Type.STRING },
                compStudent: { type: Type.STRING },
                designTeacher: { type: Type.STRING },
                designStudent: { type: Type.STRING },
                realTeacher: { type: Type.STRING },
                realStudent: { type: Type.STRING },
                remarks: { type: Type.STRING },
              },
              required: [
                'mainCompetence',
                'specificCompetence',
                'introTeacher',
                'introStudent',
                'compTeacher',
                'compStudent',
                'designTeacher',
                'designStudent',
                'realTeacher',
                'realStudent',
                'remarks',
              ],
            },
          },
        });
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          const docHtml = buildInstantOfficialDocument('lessonplan', meta, parsed);
          return res.json({ html: docHtml, source: 'gemini' });
        }
      } else if (type === 'lessonnotes') {
        const docCacheKey = `doc:lessonnotes:v2:${meta.cls}:${meta.subject}:${meta.topic}:${meta.subTopic}:${tbInfo.bookTitle}`;
        const jsonText = await withHighTrafficDedupe(
          docCacheKey,
          () =>
            generateContentWithQuotaFallback(ai, {
              contents: `Create comprehensive official Tanzanian TIE Lesson Notes for Class: ${meta.cls}, Subject: ${meta.subject}, Main Topic: ${meta.topic}, Sub-Topic: ${meta.subTopic}. Strictly follow the attached textbook "${tbInfo.bookTitle}" (${tbInfo.matchedChapter}) and its sub-topics (${tbInfo.subTopicsList.join(', ')}): ${resourceSummary}. Include 3 detailed keyConcepts (directly explaining the textbook sub-topics and labeled diagram components), 2 step-by-step workedExamples, and 3 NECTA-style practiceQuestions with marking hints. STRICT MATHJAX RULE: Format all mathematical expressions, formulas, fractions (\\frac{a}{b}), roots (\\sqrt{x}), exponents (x^2), logarithms (\\log_{10}(x)), and scientific equations inside $...$ inline LaTeX delimiters.`,
              config: {
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    keyConcepts: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          heading: { type: Type.STRING },
                          explanation: { type: Type.STRING },
                        },
                        required: ['heading', 'explanation'],
                      },
                    },
                    workedExamples: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          problem: { type: Type.STRING },
                          solution: { type: Type.STRING },
                        },
                        required: ['problem', 'solution'],
                      },
                    },
                    practiceQuestions: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          question: { type: Type.STRING },
                          answerHint: { type: Type.STRING },
                        },
                        required: ['question', 'answerHint'],
                      },
                    },
                  },
                  required: ['keyConcepts', 'workedExamples', 'practiceQuestions'],
                },
              },
            }),
          (val) => Boolean(val && val.length > 10)
        );
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          const docHtml = buildInstantOfficialDocument('lessonnotes', meta, parsed);
          return res.json({ html: docHtml, source: 'gemini' });
        }
      } else if (type === 'markingscheme') {
        const jsonText = await generateContentWithQuotaFallback(ai, {
          contents: `Create 4 detailed NECTA examination questions and marking rubric items for Class: ${meta.cls}, Subject: ${meta.subject}, Main Topic: ${meta.topic}, Sub-Topic: ${meta.subTopic}. Reference uploaded past papers: ${resourceSummary}. Use <br/> between rubric bullet points.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                markingItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      qn: { type: Type.STRING },
                      item: { type: Type.STRING },
                      rubric: { type: Type.STRING },
                      marks: { type: Type.STRING },
                    },
                    required: ['qn', 'item', 'rubric', 'marks'],
                  },
                },
              },
              required: ['markingItems'],
            },
          },
        });
        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          const docHtml = buildInstantOfficialDocument('markingscheme', meta, parsed);
          return res.json({ html: docHtml, source: 'gemini' });
        }
      }
    } catch {
      // Cleanly fall back to built-in official TIE/NECTA document builder below
    }
  }

  const html = buildInstantOfficialDocument(type, meta);
  return res.json({ html, source: 'local' });
});

// Helper to build NECTA-aligned fallback questions for a class, subject, specific topic, subTopic, and site resources
function buildFallbackTopicQuizQuestions(
  cls: string,
  subject: string,
  topic?: string,
  siteResources?: SiteResourceContext,
  subTopic?: string,
  sourceFilter: 'ALL' | 'BOOK' | 'PAPER' | 'textbook' | 'past_paper' = 'ALL'
) {
  return buildContentIntegratedQuizQuestions(cls, subject, topic, siteResources, subTopic, sourceFilter);
}

// Moha AI Interactive Quiz & Game Question Generator Endpoint (integrates specific topic, subTopic & uploaded website books/past papers + Non-Repeating Question Bank)
app.post('/api/moha/quiz', aiStandardRateLimiter, async (req, res) => {
  const {
    cls = 'Form 1',
    subject = 'Basic Mathematics',
    topic,
    subTopic,
    sourceFilter = 'ALL',
    siteResources,
    count = 20,
    specificResourceTitle,
    excludeSignatures = [],
    variantOffset = 0,
  } = (req.body || {}) as {
    cls?: string;
    subject?: string;
    topic?: string;
    subTopic?: string;
    sourceFilter?: 'ALL' | 'BOOK' | 'PAPER' | 'textbook' | 'past_paper';
    siteResources?: SiteResourceContext;
    count?: number;
    specificResourceTitle?: string;
    excludeSignatures?: string[];
    variantOffset?: number;
  };

  const targetCount = Math.min(25, Math.max(4, Number(count) || 20));
  const excludedSet = new Set(
    Array.isArray(excludeSignatures)
      ? excludeSignatures.map((s) => String(s || '').trim().toLowerCase()).filter(Boolean)
      : []
  );

  // 1. Check Persistent Server Textbook Question Bank first for unseen questions!
  const parseTopicLabelServer = (raw: string) => {
    const cleaned = (raw || '').trim();
    const chMatch = cleaned.match(/^(?:Chapter|Topic)\s*(\d+)\s*[:.-]?\s*(.*)$/i);
    const chapterNum = chMatch ? chMatch[1] : null;
    const withoutPrefix = chMatch ? chMatch[2] : cleaned;
    const core = withoutPrefix
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/—.*$/, '')
      .trim()
      .toLowerCase();
    return { chapterNum, core };
  };

  const storedForClassSubject = (await getServerStoredQuestions(cls, subject)).filter((q) => {
    if (topic && topic !== 'ALL') {
      const sel = parseTopicLabelServer(topic);
      const qTop = parseTopicLabelServer(q.topic || '');
      if (sel.chapterNum && qTop.chapterNum && sel.chapterNum !== qTop.chapterNum) {
        return false;
      }
      if (sel.core && qTop.core) {
        if (qTop.core === sel.core || qTop.core.includes(sel.core) || sel.core.includes(qTop.core)) {
          return true;
        }
      }
      const stopWords = new Set(['and', 'the', 'of', 'in', 'to', 'for', 'with', 'on', 'by', 'a', 'an', 'chapter', 'topic', 'introduction']);
      const selWords = sel.core.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3 && !stopWords.has(w));
      const qCombined = `${qTop.core} ${(q.subTopic || '').toLowerCase()}`.replace(/[^a-z0-9\s]/g, ' ');
      if (selWords.length > 0 && selWords.every((w) => qCombined.includes(w))) {
        return true;
      }
      return false;
    }
    return true;
  });

  const seenBankSigs = new Set<string>();
  const unseenFromBank = storedForClassSubject
    .filter((q) => {
      if (!q.signature || excludedSet.has(q.signature) || seenBankSigs.has(q.signature)) {
        return false;
      }
      seenBankSigs.add(q.signature);
      return true;
    })
    .map((q) => ({
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      hint: q.hint,
      topic: q.topic,
      subTopic: q.subTopic,
      sourceRef: q.sourceBookTitle,
    }));

  return res.json({
    questions: unseenFromBank.slice(0, targetCount),
    source: 'question_bank',
  });
});

// ==================== CHALLENGE A FRIEND & LEADERBOARD STORE ====================
interface ChallengeLeaderboardEntry {
  id: string;
  playerName: string;
  school: string;
  score: number;
  total: number;
  percentage: number;
  timeSeconds: number;
  completedAt: string;
}

interface TopicQuizChallenge {
  id: string;
  cls: string;
  subject: string;
  topic: string;
  createdBy: string;
  createdAt: string;
  questions: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    topic?: string;
  }>;
  leaderboard: ChallengeLeaderboardEntry[];
}

const challengesStore = new Map<string, TopicQuizChallenge>();

function normalizeChallengeCode(raw: string): string {
  return String(raw || '')
    .trim()
    .toUpperCase();
}

// Seed initial NECTA topic challenges so Leaderboard is immediately active
(function seedDefaultChallenges() {
  const seedList: Array<{
    id: string;
    cls: string;
    subject: string;
    topic: string;
    createdBy: string;
    entries: Array<{ playerName: string; school: string; score: number; total: number; timeSeconds: number }>;
  }> = [
    {
      id: 'MATH-301',
      cls: 'Form 3',
      subject: 'Basic Mathematics',
      topic: 'Relations & Functions',
      createdBy: 'Amina Juma',
      entries: [
        { playerName: 'Amina Juma', school: 'Ilboru Secondary', score: 20, total: 20, timeSeconds: 138 },
        { playerName: 'Kelvin Massawe', school: 'Mzumbe Secondary', score: 19, total: 20, timeSeconds: 152 },
        { playerName: 'Neema Mwakyusa', school: 'Jangwani Secondary', score: 18, total: 20, timeSeconds: 164 },
      ],
    },
    {
      id: 'PHYS-204',
      cls: 'Form 3',
      subject: 'Physics',
      topic: 'Current Electricity (Ohm’s Law)',
      createdBy: 'Baraka Mushi',
      entries: [
        { playerName: 'Baraka Mushi', school: 'Kibaha Secondary', score: 20, total: 20, timeSeconds: 134 },
        { playerName: 'Fatuma Ally', school: 'Feza Girls', score: 19, total: 20, timeSeconds: 149 },
      ],
    },
  ];

  seedList.forEach((s) => {
    const code = normalizeChallengeCode(s.id);
    challengesStore.set(code, {
      id: code,
      cls: s.cls,
      subject: s.subject,
      topic: s.topic,
      createdBy: s.createdBy,
      createdAt: new Date().toISOString().split('T')[0],
      questions: buildFallbackTopicQuizQuestions(s.cls, s.subject, s.topic),
      leaderboard: s.entries.map((e, idx) => ({
        id: `seed-${code}-${idx}`,
        playerName: e.playerName,
        school: e.school,
        score: e.score,
        total: e.total,
        percentage: Math.round((e.score / e.total) * 100),
        timeSeconds: e.timeSeconds,
        completedAt: new Date().toISOString().split('T')[0],
      })),
    });
  });
})();

function sortLeaderboard(entries: ChallengeLeaderboardEntry[]): ChallengeLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.percentage !== a.percentage) return b.percentage - a.percentage;
    if (b.score !== a.score) return b.score - a.score;
    return a.timeSeconds - b.timeSeconds;
  });
}

// List all challenges
app.get('/api/challenges', (_req, res) => {
  const list = Array.from(challengesStore.values()).map((c) => ({
    ...c,
    leaderboard: sortLeaderboard(c.leaderboard),
  }));
  const rawAppUrl = process.env.APP_URL || '';
  const publicAppUrl = rawAppUrl.replace('//ais-dev-', '//ais-pre-');
  res.json({ challenges: list, publicAppUrl });
});

// Get a specific challenge by ID/Code (or dynamically create if shared via URL/Code)
app.get('/api/challenges/:id', (req, res) => {
  const code = normalizeChallengeCode(req.params.id);
  const cls = String(req.query.cls || 'Form 3');
  const subject = String(req.query.sub || 'Basic Mathematics');
  const topic = String(req.query.topic || 'Core Competence');
  const createdBy = String(req.query.by || 'Classmate');

  let challenge = challengesStore.get(code);
  if (!challenge) {
    challenge = {
      id: code,
      cls,
      subject,
      topic,
      createdBy,
      createdAt: new Date().toISOString().split('T')[0],
      questions: buildFallbackTopicQuizQuestions(cls, subject, topic),
      leaderboard: [],
    };
    challengesStore.set(code, challenge);
  }

  return res.json({
    challenge: {
      ...challenge,
      leaderboard: sortLeaderboard(challenge.leaderboard),
    },
  });
});

// Create a new 'Challenge a Friend' Topic Quiz Code & Link
app.post('/api/challenges/create', challengeMutationRateLimiter, (req, res) => {
  const {
    cls = 'Form 3',
    subject = 'Basic Mathematics',
    topic = 'Core Competence',
    createdBy = 'Student',
    school = 'Elimika Secondary',
    questions,
    creatorScore,
    creatorTimeSeconds = 45,
  } = (req.body || {}) as {
    cls?: string;
    subject?: string;
    topic?: string;
    createdBy?: string;
    school?: string;
    questions?: TopicQuizChallenge['questions'];
    creatorScore?: number;
    creatorTimeSeconds?: number;
  };

  const prefix =
    String(subject)
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 4)
      .toUpperCase() || 'QUIZ';
  const randNum = Math.floor(100 + Math.random() * 900);
  const id = `${prefix}-${randNum}`;

  const quizQuestions =
    Array.isArray(questions) && questions.length > 0
      ? questions.slice(0, 25)
      : buildFallbackTopicQuizQuestions(cls, subject, topic);

  const leaderboard: ChallengeLeaderboardEntry[] = [];
  if (typeof creatorScore === 'number') {
    leaderboard.push({
      id: `entry-${Date.now()}`,
      playerName: String(createdBy).trim().slice(0, 80) || 'Challenger',
      school: String(school).trim().slice(0, 120) || 'Elimika Secondary',
      score: Math.max(0, Math.min(quizQuestions.length, creatorScore)),
      total: quizQuestions.length,
      percentage: Math.round((Math.max(0, Math.min(quizQuestions.length, creatorScore)) / Math.max(1, quizQuestions.length)) * 100),
      timeSeconds: Math.max(5, Number(creatorTimeSeconds) || 40),
      completedAt: new Date().toISOString().split('T')[0],
    });
  }

  const newChallenge: TopicQuizChallenge = {
    id,
    cls: String(cls).slice(0, 60),
    subject: String(subject).slice(0, 120),
    topic: String(topic).slice(0, 200),
    createdBy: String(createdBy).trim().slice(0, 80) || 'Student',
    createdAt: new Date().toISOString().split('T')[0],
    questions: quizQuestions,
    leaderboard: sortLeaderboard(leaderboard),
  };

  challengesStore.set(id, newChallenge);
  return res.json({ challenge: newChallenge });
});

// Submit a score to a Challenge Leaderboard
app.post('/api/challenges/:id/submit', challengeMutationRateLimiter, (req, res) => {
  const code = normalizeChallengeCode(req.params.id);
  const {
    playerName = 'Student',
    school = 'Tanzania Secondary',
    score = 0,
    total = 20,
    timeSeconds = 120,
    cls = 'Form 3',
    subject = 'Basic Mathematics',
    topic = 'Core Competence',
  } = (req.body || {}) as {
    playerName?: string;
    school?: string;
    score?: number;
    total?: number;
    timeSeconds?: number;
    cls?: string;
    subject?: string;
    topic?: string;
  };

  let challenge = challengesStore.get(code);
  if (!challenge) {
    challenge = {
      id: code,
      cls: String(cls).slice(0, 60),
      subject: String(subject).slice(0, 120),
      topic: String(topic).slice(0, 200),
      createdBy: String(playerName).slice(0, 80),
      createdAt: new Date().toISOString().split('T')[0],
      questions: buildFallbackTopicQuizQuestions(cls, subject, topic),
      leaderboard: [],
    };
    challengesStore.set(code, challenge);
  }

  const cleanName = String(playerName).trim().slice(0, 80) || 'Anonymous Student';
  const cleanSchool = String(school).trim().slice(0, 120) || 'Elimika Secondary';
  const boundedTotal = Math.max(1, Math.min(100, Number(total) || 20));
  const boundedScore = Math.max(0, Math.min(boundedTotal, Number(score) || 0));
  const pct = Math.round((boundedScore / boundedTotal) * 100);
  const newEntry: ChallengeLeaderboardEntry = {
    id: `score-${Date.now()}`,
    playerName: cleanName,
    school: cleanSchool,
    score: boundedScore,
    total: boundedTotal,
    percentage: pct,
    timeSeconds: Math.max(3, Number(timeSeconds) || 35),
    completedAt: new Date().toISOString().split('T')[0],
  };

  // Update if same player improved score, otherwise add entry
  const existingIdx = challenge.leaderboard.findIndex(
    (e) => e.playerName.toLowerCase() === cleanName.toLowerCase()
  );
  if (existingIdx >= 0) {
    const prev = challenge.leaderboard[existingIdx];
    if (
      newEntry.percentage > prev.percentage ||
      (newEntry.percentage === prev.percentage && newEntry.timeSeconds < prev.timeSeconds)
    ) {
      challenge.leaderboard[existingIdx] = newEntry;
    }
  } else {
    challenge.leaderboard.push(newEntry);
  }

  challenge.leaderboard = sortLeaderboard(challenge.leaderboard);

  return res.json({
    challenge: {
      ...challenge,
      leaderboard: challenge.leaderboard,
    },
  });
});

// Moha AI Revision Flashcards Generator Endpoint
app.post('/api/moha/flashcards', aiStandardRateLimiter, async (req, res) => {
  const { cls = 'Form 3', subject = 'Basic Mathematics' } = (req.body || {}) as {
    cls?: string;
    subject?: string;
  };

  const syllabusTopics = getSyllabusTopicsForClassSubject(cls, subject);
  const ai = getGenAIClient();

  if (ai) {
    try {
      const flashcardCacheKey = `flashcards:${cls}:${subject}`;
      const jsonText = await withHighTrafficDedupe(
        flashcardCacheKey,
        () =>
          generateContentWithQuotaFallback(ai, {
            contents: `Generate 5 high-yield revision flashcards for Tanzanian ${cls} ${subject} covering these official TIE syllabus topics: ${syllabusTopics.join(
              '; '
            )}. Each flashcard must have an id, topic, front (clear question or concept prompt), back (concise TIE/NECTA model answer), and formulaOrKeyPoint. STRICT MATHJAX RULE: Format all mathematical expressions, formulas, fractions (\\frac{a}{b}), exponents (x^2), roots (\\sqrt{x}), and scientific equations inside $...$ inline LaTeX delimiters.`,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    formulaOrKeyPoint: { type: Type.STRING },
                  },
                  required: ['id', 'topic', 'front', 'back', 'formulaOrKeyPoint'],
                },
              },
            },
          }),
        (val) => Boolean(val && val.length > 10)
      );
      if (jsonText) {
        const cards = JSON.parse(jsonText);
        if (Array.isArray(cards) && cards.length > 0) {
          return res.json({ flashcards: cards, source: 'gemini' });
        }
      }
    } catch {
      // Cleanly fall back to built-in flashcard generator below
    }
  }

  return res.json({
    flashcards: getDefaultFlashcardsForSubject(cls, subject),
    source: 'local',
  });
});

// Google Play Store Trusted Web Activity (TWA) Digital Asset Links endpoint
const ASSETLINKS_CONFIG_PATH = path.join(os.tmpdir(), 'elimika-assetlinks-config.json');
const DEFAULT_PLAY_STORE_SHA256_FINGERPRINTS: string[] = [
  'AF:36:16:F9:1A:D7:5F:B0:F4:BC:13:6C:EB:F3:F0:20:C8:B2:F5:2C:27:E7:15:98:08:0B:7D:A2:63:EB:17:84',
  '0E:F7:F5:2A:AD:EA:10:C4:F9:5E:BE:08:1F:A4:61:EC:15:D0:11:19:D7:36:0B:84:AE:43:F9:85:D1:5D:1C:39',
  '28:C5:33:47:35:D2:92:50:EA:30:BC:F2:26:AF:A8:FD:DF:B2:75:01:C3:0D:08:E0:4A:CF:EF:93:B1:55:72:9B',
  'BD:01:CB:07:B7:1E:E8:B5:E0:86:6D:AE:A1:81:9B:CC:A0:F3:49:8E:21:2C:F2:60:0B:3C:B7:07:EC:29:70:FC',
];

function parseSha256Fingerprints(raw: unknown): string[] {
  const combined: string[] = [...DEFAULT_PLAY_STORE_SHA256_FINGERPRINTS];
  const addToken = (token: string) => {
    const cleaned = token.replace(/["'\s]/g, '').toUpperCase();
    if (cleaned && cleaned !== '00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00' && !combined.includes(cleaned)) {
      combined.push(cleaned);
    }
  };
  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      if (typeof item === 'string') {
        item.split(/[\n,]+/).forEach(addToken);
      }
    });
  } else if (typeof raw === 'string') {
    raw.split(/[\n,]+/).forEach(addToken);
  }
  return combined;
}

let runtimePlayStorePackage = process.env.ANDROID_PACKAGE_NAME || 'online.elimika.ap';
let runtimePlayStoreSha256List: string[] = parseSha256Fingerprints(process.env.ANDROID_SHA256_FINGERPRINT);

try {
  if (fs.existsSync(ASSETLINKS_CONFIG_PATH)) {
    const saved = JSON.parse(fs.readFileSync(ASSETLINKS_CONFIG_PATH, 'utf-8'));
    if (saved.packageName) runtimePlayStorePackage = String(saved.packageName).trim();
    if (saved.sha256Fingerprints || saved.sha256Fingerprint) {
      runtimePlayStoreSha256List = parseSha256Fingerprints(saved.sha256Fingerprints || saved.sha256Fingerprint);
    }
  }
} catch {
  // ignore read error
}

app.get('/.well-known/assetlinks.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  const packageNames = Array.from(
    new Set([runtimePlayStorePackage, 'online.elimika.ap', 'online.elimika.twa', 'online.elimika.tanzania'].filter(Boolean))
  );
  res.json(
    packageNames.map((pkg) => ({
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: pkg,
        sha256_cert_fingerprints: runtimePlayStoreSha256List,
      },
    }))
  );
});

const ANDROID_PACKAGE_REGEX = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/;
const SHA256_FINGERPRINT_REGEX = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/i;

app.post('/api/playstore/assetlinks', requireAdminAuth, (req, res) => {
  const { packageName, sha256Fingerprint, sha256Fingerprints } = (req.body || {}) as {
    packageName?: unknown;
    sha256Fingerprint?: unknown;
    sha256Fingerprints?: unknown;
  };

  if (packageName !== undefined) {
    if (
      typeof packageName !== 'string' ||
      packageName.trim().length > 120 ||
      !ANDROID_PACKAGE_REGEX.test(packageName.trim())
    ) {
      return res.status(400).json({
        error: 'Invalid Android package name format (expected e.g. online.elimika.twa).',
      });
    }
    runtimePlayStorePackage = packageName.trim();
  }

  const rawFpInput = sha256Fingerprints ?? sha256Fingerprint;
  if (rawFpInput !== undefined) {
    const candidateTokens: string[] = [];
    if (Array.isArray(rawFpInput)) {
      rawFpInput.forEach((item) => {
        if (typeof item === 'string') {
          item
            .split(/[\n,]+/)
            .map((t) => t.replace(/["'\s]/g, '').toUpperCase())
            .filter(Boolean)
            .forEach((t) => candidateTokens.push(t));
        }
      });
    } else if (typeof rawFpInput === 'string') {
      rawFpInput
        .split(/[\n,]+/)
        .map((t) => t.replace(/["'\s]/g, '').toUpperCase())
        .filter(Boolean)
        .forEach((t) => candidateTokens.push(t));
    } else {
      return res.status(400).json({ error: 'Invalid SHA-256 fingerprint format.' });
    }

    for (const token of candidateTokens) {
      if (!SHA256_FINGERPRINT_REGEX.test(token)) {
        return res.status(400).json({
          error: `Invalid SHA-256 certificate fingerprint: ${token}`,
        });
      }
    }
    runtimePlayStoreSha256List = parseSha256Fingerprints(rawFpInput);
  }

  try {
    const dir = path.dirname(ASSETLINKS_CONFIG_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      ASSETLINKS_CONFIG_PATH,
      JSON.stringify(
        {
          packageName: runtimePlayStorePackage,
          sha256Fingerprints: runtimePlayStoreSha256List,
        },
        null,
        2
      ),
      'utf-8'
    );
  } catch {
    // ignore write error
  }
  return res.json({
    ok: true,
    packageName: runtimePlayStorePackage,
    sha256Fingerprints: runtimePlayStoreSha256List,
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// ==================== VEO 3.1 PHOTO-TO-VIDEO 3-STEP ENDPOINTS ====================
app.post('/api/generate-video', videoGenerationRateLimiter, async (req, res) => {
  const {
    prompt = 'Animate this image with smooth cinematic motion',
    imageBase64,
    imageMimeType = 'image/png',
    aspectRatio = '16:9',
  } = (req.body || {}) as {
    prompt?: string;
    imageBase64?: string;
    imageMimeType?: string;
    aspectRatio?: '16:9' | '9:16';
  };

  if (typeof prompt === 'string' && prompt.length > 1000) {
    return res.status(400).json({ error: 'Video prompt exceeds maximum length (1,000 characters).' });
  }
  if (typeof imageBase64 === 'string' && imageBase64.length > 10_000_000) {
    return res.status(400).json({ error: 'Video reference image exceeds maximum size.' });
  }

  const validAspect: '16:9' | '9:16' = aspectRatio === '9:16' ? '9:16' : '16:9';
  const ai = getGenAIClient();
  if (!ai) {
    return res.status(400).json({
      error: 'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: String(prompt).slice(0, 1000),
      ...(imageBase64
        ? {
            image: {
              imageBytes: imageBase64,
              mimeType: imageMimeType,
            },
          }
        : {}),
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: validAspect,
      },
    });
    return res.json({ operationName: operation.name });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to start Veo video generation.',
    });
  }
});

app.post('/api/video-status', aiStandardRateLimiter, async (req, res) => {
  const { operationName } = (req.body || {}) as { operationName?: string };
  if (!operationName || typeof operationName !== 'string' || operationName.length > 300) {
    return res.status(400).json({ error: 'Missing or invalid operationName' });
  }
  const ai = getGenAIClient();
  if (!ai) {
    return res.status(400).json({ error: 'Gemini API key not configured' });
  }
  try {
    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    return res.json({ done: Boolean(updated.done) });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to check video operation status.',
    });
  }
});

app.post('/api/video-download', aiStandardRateLimiter, async (req, res) => {
  const { operationName } = (req.body || {}) as { operationName?: string };
  if (!operationName || typeof operationName !== 'string' || operationName.length > 300) {
    return res.status(400).json({ error: 'Missing or invalid operationName' });
  }
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  const ai = getGenAIClient();
  if (!ai || !apiKey) {
    return res.status(400).json({ error: 'Gemini API key not configured' });
  }
  try {
    const op = new GenerateVideosOperation();
    op.name = operationName;
    const updated = await ai.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      return res.status(404).json({ error: 'Generated video URI not found in completed operation.' });
    }
    let parsedVideoUrl: URL;
    try {
      parsedVideoUrl = new URL(uri);
    } catch {
      return res.status(502).json({ error: 'Invalid generated video URI.' });
    }
    if (
      parsedVideoUrl.protocol !== 'https:' ||
      !parsedVideoUrl.hostname.toLowerCase().endsWith('.googleapis.com')
    ) {
      return res.status(502).json({ error: 'Untrusted video download host rejected.' });
    }
    const videoRes = await fetch(parsedVideoUrl.toString(), {
      headers: { 'x-goog-api-key': apiKey.trim() },
    });
    if (!videoRes.ok || !videoRes.body) {
      return res.status(502).json({ error: `Failed to fetch video stream (${videoRes.status})` });
    }
    res.setHeader('Content-Type', 'video/mp4');
    await videoRes.body.pipeTo(
      new WritableStream({
        write(chunk) {
          res.write(chunk);
        },
        close() {
          res.end();
        },
      })
    );
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to download generated video.',
    });
  }
});

// Google AdMob configuration & live app-ads.txt publisher verification
const ADMOB_CONFIG_PATH = path.join(os.tmpdir(), 'elimika-admob-config.json');
const ADMOB_PUBLISHER_ID_REGEX = /^(ca-)?pub-\d{16}$/;
const ADMOB_APP_ID_REGEX = /^ca-app-pub-\d{16}~\d{10}$/;
const ADMOB_UNIT_ID_REGEX = /^ca-app-pub-\d{16}\/\d{10}$/;

interface ServerAdMobConfig {
  enabled: boolean;
  testMode: boolean;
  publisherId: string;
  androidAppId: string;
  bannerUnitId: string;
  interstitialUnitId: string;
  rewardedUnitId: string;
}

function normalizeAdMobPublisherId(raw: string): string {
  const cleaned = raw.trim();
  if (!ADMOB_PUBLISHER_ID_REGEX.test(cleaned)) return 'pub-7814843623545511';
  return cleaned.startsWith('ca-') ? cleaned.slice(3) : cleaned;
}

let runtimeAdMobConfig: ServerAdMobConfig = {
  enabled: true,
  testMode: process.env.ADMOB_TEST_MODE === 'true',
  publisherId: normalizeAdMobPublisherId(process.env.ADMOB_PUBLISHER_ID || 'pub-7814843623545511'),
  androidAppId: ADMOB_APP_ID_REGEX.test((process.env.ADMOB_ANDROID_APP_ID || '').trim())
    ? (process.env.ADMOB_ANDROID_APP_ID || '').trim()
    : 'ca-app-pub-7814843623545511~9690716700',
  bannerUnitId: ADMOB_UNIT_ID_REGEX.test((process.env.ADMOB_BANNER_UNIT_ID || '').trim())
    ? (process.env.ADMOB_BANNER_UNIT_ID || '').trim()
    : 'ca-app-pub-7814843623545511/5352444077',
  interstitialUnitId: ADMOB_UNIT_ID_REGEX.test((process.env.ADMOB_INTERSTITIAL_UNIT_ID || '').trim())
    ? (process.env.ADMOB_INTERSTITIAL_UNIT_ID || '').trim()
    : 'ca-app-pub-7814843623545511/1766094843',
  rewardedUnitId: ADMOB_UNIT_ID_REGEX.test((process.env.ADMOB_REWARDED_UNIT_ID || '').trim())
    ? (process.env.ADMOB_REWARDED_UNIT_ID || '').trim()
    : '',
};

try {
  if (fs.existsSync(ADMOB_CONFIG_PATH)) {
    const saved = JSON.parse(fs.readFileSync(ADMOB_CONFIG_PATH, 'utf-8')) as Partial<ServerAdMobConfig>;
    if (typeof saved.enabled === 'boolean') runtimeAdMobConfig.enabled = saved.enabled;
    if (typeof saved.testMode === 'boolean') runtimeAdMobConfig.testMode = saved.testMode;
    if (typeof saved.publisherId === 'string' && ADMOB_PUBLISHER_ID_REGEX.test(saved.publisherId.trim())) {
      runtimeAdMobConfig.publisherId = normalizeAdMobPublisherId(saved.publisherId);
    }
    if (typeof saved.androidAppId === 'string' && (saved.androidAppId === '' || ADMOB_APP_ID_REGEX.test(saved.androidAppId.trim()))) {
      runtimeAdMobConfig.androidAppId = saved.androidAppId.trim();
    }
    if (typeof saved.bannerUnitId === 'string' && (saved.bannerUnitId === '' || ADMOB_UNIT_ID_REGEX.test(saved.bannerUnitId.trim()))) {
      runtimeAdMobConfig.bannerUnitId = saved.bannerUnitId.trim();
    }
    if (
      typeof saved.interstitialUnitId === 'string' &&
      (saved.interstitialUnitId === '' || ADMOB_UNIT_ID_REGEX.test(saved.interstitialUnitId.trim()))
    ) {
      runtimeAdMobConfig.interstitialUnitId = saved.interstitialUnitId.trim();
    }
    if (
      typeof saved.rewardedUnitId === 'string' &&
      (saved.rewardedUnitId === '' || ADMOB_UNIT_ID_REGEX.test(saved.rewardedUnitId.trim()))
    ) {
      runtimeAdMobConfig.rewardedUnitId = saved.rewardedUnitId.trim();
    }
  }
} catch {
  // ignore corrupted temp config file
}

// ==================== FIRST-PAGE / COVER PREVIEW & DIRECT SOCIAL SHARE LINKS ====================
function cleanShareDocumentTitle(rawTitle: string): string {
  return (
    String(rawTitle || '')
      .replace(/\.(pdf|docx?|pptx?)$/i, '')
      .replace(
        /[\s_-]*(?:www\.)?(?:elimika\.online|elimika\.co\.tz|elimika\.com|elimuzone\.com|wazaelimu\.com|msomibora\.com|shuledirect\.co\.tz|wazaelimu\s+com)\b/gi,
        ''
      )
      .replace(/\s+/g, ' ')
      .replace(/^[\s\-–—_]+|[\s\-–—_]+$/g, '')
      .trim() || 'Elimika Document'
  );
}

function parseServerSheetCSV(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;
  const cleanText = String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n');

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i];
    const nextChar = cleanText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\n') {
        currentRow.push(currentField.trim());
        if (currentRow.some((f) => f.length > 0)) rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((f) => f.length > 0)) rows.push(currentRow);
  }
  return rows;
}

interface ShareDocMetadata {
  id: string;
  title: string;
  form: string;
  subject: string;
  pageType: 'books' | 'papers' | 'syllabus';
  driveId: string | null;
}

let cachedSheetRows: { rows: string[][]; fetchedAt: number } | null = null;

async function getServerSheetRows(): Promise<string[][]> {
  if (cachedSheetRows && Date.now() - cachedSheetRows.fetchedAt < 15 * 60 * 1000) {
    return cachedSheetRows.rows;
  }
  const endpoints = [
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(CONFIG.SHEET_ID)}/gviz/tq?tqx=out:csv`,
    `https://docs.google.com/spreadsheets/d/${encodeURIComponent(CONFIG.SHEET_ID)}/export?format=csv`,
  ];
  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const text = await res.text();
        if (text && text.length > 20 && !/<!doctype\s+html|<html\b/i.test(text.slice(0, 300))) {
          const rows = parseServerSheetCSV(text);
          cachedSheetRows = { rows, fetchedAt: Date.now() };
          return rows;
        }
      }
    } catch {
      // try next
    }
  }
  return cachedSheetRows ? cachedSheetRows.rows : [];
}

async function resolveShareDocMetadata(
  docId: string,
  hintPageType?: string,
  queryTitle?: string,
  querySubtitle?: string,
  queryDriveId?: string
): Promise<ShareDocMetadata> {
  const normalizedPageType: 'books' | 'papers' | 'syllabus' =
    hintPageType === 'books' || hintPageType === 'syllabus' || hintPageType === 'papers'
      ? hintPageType
      : 'papers';

  // 1. Check OFFICIAL_ATTACHED_TIE_BOOKS
  const officialBook = OFFICIAL_ATTACHED_TIE_BOOKS.find((b) => b.id === docId);
  if (officialBook) {
    return {
      id: officialBook.id,
      title: cleanShareDocumentTitle(officialBook.title),
      form: officialBook.form,
      subject: officialBook.subject,
      pageType: officialBook.isSyllabus ? 'syllabus' : officialBook.isBook ? 'books' : normalizedPageType,
      driveId: extractDriveFileIdFromUrl(officialBook.paperUrl) || queryDriveId || null,
    };
  }

  // 2. Check serverAttachedResources
  const attached = serverAttachedResources.get(docId);
  if (attached) {
    return {
      id: attached.id,
      title: cleanShareDocumentTitle(attached.title),
      form: attached.form,
      subject: attached.subject,
      pageType: attached.isSyllabus ? 'syllabus' : attached.isBook ? 'books' : normalizedPageType,
      driveId: extractDriveFileIdFromUrl(attached.paperUrl) || queryDriveId || null,
    };
  }

  // 3. Check Google Sheet row if docId is sheet-<rowIndex>
  const sheetMatch = docId.match(/^sheet-(\d+)$/);
  if (sheetMatch) {
    const rowIdx = parseInt(sheetMatch[1], 10);
    const rows = await getServerSheetRows();
    const cols = rows[rowIdx];
    if (Array.isArray(cols) && cols.length > 0) {
      const rawTitle = (cols[0] || '').trim();
      const rawForm = (cols[1] || '').trim();
      const rawSubject = (cols[2] || '').trim();
      const rawCat = (cols[4] || '').trim().toLowerCase();
      const paperUrl = (cols[5] || '').trim();
      const form = normalizeClassName(rawForm);
      const subject = normalizeSubjectName(rawSubject || 'General', rawTitle);
      const isSyllabus = rawCat.includes('syllabus') || rawCat.includes('muhtasari');
      const isBook = !isSyllabus && /\b(book|kitabu|textbook)\b/i.test(rawCat);
      return {
        id: docId,
        title: cleanShareDocumentTitle(rawTitle || queryTitle || `${form} ${subject}`),
        form,
        subject,
        pageType: isSyllabus ? 'syllabus' : isBook ? 'books' : normalizedPageType,
        driveId: extractDriveFileIdFromUrl(paperUrl) || queryDriveId || null,
      };
    }
  }

  // 4. Fallback to query hints
  const [fallbackForm = '', fallbackSubject = ''] = (querySubtitle || '').split('·').map((s) => s.trim());
  return {
    id: docId,
    title: cleanShareDocumentTitle(queryTitle || 'Elimika Document'),
    form: fallbackForm,
    subject: fallbackSubject,
    pageType: normalizedPageType,
    driveId: queryDriveId && /^[a-zA-Z0-9_-]{15,80}$/.test(queryDriveId) ? queryDriveId : null,
  };
}

const shareCoverImageCache = new Map<string, { buffer: Buffer; contentType: string; fetchedAt: number }>();

function extractFirstPageJpegFromPdfBytes(buf: Buffer): Buffer | null {
  const jpegStartSig = Buffer.from([0xff, 0xd8, 0xff]);
  const endstreamSig = Buffer.from('endstream');
  let pos = 0;
  let fallbackJpeg: Buffer | null = null;

  while (pos < buf.length) {
    const start = buf.indexOf(jpegStartSig, pos);
    if (start < 0) break;
    const endstreamPos = buf.indexOf(endstreamSig, start);
    const rawEnd = endstreamPos > start ? endstreamPos : buf.length;
    const streamLen = rawEnd - start;

    if (streamLen >= 3000) {
      // Find last 0xFF 0xD9 inside [start, rawEnd]
      let jpegEnd = rawEnd;
      for (let i = rawEnd - 2; i > start + 100; i--) {
        if (buf[i] === 0xff && buf[i + 1] === 0xd9) {
          jpegEnd = i + 2;
          break;
        }
      }
      const candidate = Buffer.from(buf.subarray(start, jpegEnd));
      // Prefer full-page cover image (>= 15 KB) over small scanner watermark stamps
      if (candidate.length >= 15000) {
        return candidate;
      }
      if (!fallbackJpeg || candidate.length > fallbackJpeg.length) {
        fallbackJpeg = candidate;
      }
    }

    pos = endstreamPos > start ? endstreamPos + 9 : start + 3;
  }

  return fallbackJpeg;
}

async function fetchDriveFirstPageCoverImage(
  rawDriveId: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const driveId = rawDriveId.replace(/\.(jpe?g|png|webp)$/i, '').trim();
  if (!/^[a-zA-Z0-9_-]{15,80}$/.test(driveId)) return null;

  const cached = shareCoverImageCache.get(driveId);
  if (cached && Date.now() - cached.fetchedAt < 6 * 60 * 60 * 1000) {
    return { buffer: cached.buffer, contentType: cached.contentType };
  }

  // Strategy 1: Google Drive native first-page thumbnail
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const thumbRes = await fetch(`https://lh3.googleusercontent.com/d/${encodeURIComponent(driveId)}=w800`, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    const ct = (thumbRes.headers.get('content-type') || '').toLowerCase();
    if (thumbRes.ok && ct.startsWith('image/')) {
      const buffer = Buffer.from(await thumbRes.arrayBuffer());
      if (buffer.length > 500) {
        if (shareCoverImageCache.size >= 60) {
          const oldestKey = shareCoverImageCache.keys().next().value;
          if (oldestKey) shareCoverImageCache.delete(oldestKey);
        }
        shareCoverImageCache.set(driveId, { buffer, contentType: ct, fetchedAt: Date.now() });
        return { buffer, contentType: ct };
      }
    }
  } catch {
    // proceed to Strategy 2
  }

  // Strategy 2: Extract Page 1 cover JPEG directly from the first ~1.1 MB of the PDF via HTTP Range
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const rangeRes = await fetch(
      `https://drive.usercontent.google.com/download?id=${encodeURIComponent(driveId)}&export=view`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0',
          Range: 'bytes=0-1150000',
        },
        signal: controller.signal,
      }
    );
    clearTimeout(timer);
    if (rangeRes.ok || rangeRes.status === 206) {
      const pdfHeadBuffer = Buffer.from(await rangeRes.arrayBuffer());
      const extractedJpeg = extractFirstPageJpegFromPdfBytes(pdfHeadBuffer);
      if (extractedJpeg && extractedJpeg.length > 1000) {
        if (shareCoverImageCache.size >= 60) {
          const oldestKey = shareCoverImageCache.keys().next().value;
          if (oldestKey) shareCoverImageCache.delete(oldestKey);
        }
        shareCoverImageCache.set(driveId, {
          buffer: extractedJpeg,
          contentType: 'image/jpeg',
          fetchedAt: Date.now(),
        });
        return { buffer: extractedJpeg, contentType: 'image/jpeg' };
      }
    }
  } catch {
    // fallback
  }

  return null;
}

app.get(['/api/share/cover/:driveId', '/api/share/cover'], async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const rawDriveId = String(req.params.driveId || req.query.f || '').trim();
  const cover = rawDriveId ? await fetchDriveFirstPageCoverImage(rawDriveId) : null;
  if (cover) {
    res.setHeader('Content-Type', cover.contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(cover.buffer);
  }
  const fallbackIconPath = path.join(__dirname, 'public', 'pwa-512x512.png');
  if (fs.existsSync(fallbackIconPath)) {
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.sendFile(fallbackIconPath);
  }
  return res.status(404).end();
});

app.get(['/s/:pageType/:docId', '/s/:docId'], async (req, res) => {
  const rawPageType = req.params.pageType ? String(req.params.pageType).trim().toLowerCase() : '';
  const rawDocId = String(req.params.docId || '').trim();
  const queryTitle = typeof req.query.t === 'string' ? req.query.t : '';
  const querySubtitle = typeof req.query.c === 'string' ? req.query.c : '';
  const queryDriveId = typeof req.query.f === 'string' ? req.query.f : '';

  const meta = await resolveShareDocMetadata(
    rawDocId,
    rawPageType,
    queryTitle,
    querySubtitle,
    queryDriveId
  );

  const rawProto = (
    (typeof req.headers['x-forwarded-proto'] === 'string'
      ? req.headers['x-forwarded-proto'].split(',')[0].trim()
      : '') ||
    req.protocol ||
    'https'
  ).toLowerCase();
  const proto = rawProto === 'http' ? 'http' : 'https';
  const rawHost = String(req.get('host') || '').trim();
  const safeHost =
    rawHost && isAllowedCorsOrigin(`${proto}://${rawHost}`) ? rawHost : 'elimika.online';
  const origin = `${proto}://${safeHost}`;

  const cleanTitle = meta.title;
  const subtitle = [meta.form, meta.subject].filter(Boolean).join(' · ') || 'Elimika Tanzania';
  const coverUrl = meta.driveId
    ? `${origin}/api/share/cover/${encodeURIComponent(meta.driveId)}.jpg`
    : `${origin}/pwa-512x512.png`;
  const canonicalShareUrl = `${origin}${req.originalUrl}`;
  const targetAppUrl = `${origin}/#page=${encodeURIComponent(meta.pageType)}&doc=${encodeURIComponent(meta.id)}`;
  const safeTargetAppUrlJson = JSON.stringify(targetAppUrl).replace(/</g, '\\u003c');

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(cleanTitle)}</title>
    <meta name="description" content="${escapeHtml(subtitle)}" />
    <meta name="robots" content="noindex, nofollow" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="elimika.online" />
    <meta property="og:title" content="${escapeHtml(cleanTitle)}" />
    <meta property="og:description" content="${escapeHtml(subtitle)}" />
    <meta property="og:url" content="${escapeHtml(canonicalShareUrl)}" />
    <meta property="og:image" content="${escapeHtml(coverUrl)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(coverUrl)}" />
    <meta property="og:image:width" content="800" />
    <meta property="og:image:height" content="1050" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(cleanTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(subtitle)}" />
    <meta name="twitter:image" content="${escapeHtml(coverUrl)}" />
    <script>window.location.replace(${safeTargetAppUrlJson});</script>
  </head>
  <body style="font-family:system-ui,sans-serif;background:#0f172a;color:#f8fafc;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;">
    <div>
      <p style="font-weight:700;font-size:16px;margin-bottom:8px;">${escapeHtml(cleanTitle)}</p>
      <p style="font-size:13px;color:#94a3b8;margin-bottom:16px;">${escapeHtml(subtitle)}</p>
      <a href="${escapeHtml(targetAppUrl)}" style="color:#38bdf8;font-size:13px;">Open Document</a>
    </div>
  </body>
</html>`);
});

app.get('/ads.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.send(`google.com, ${runtimeAdMobConfig.publisherId}, DIRECT, f08c47fec0942fa0\n`);
});

app.get('/app-ads.txt', (_req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.send(`google.com, ${runtimeAdMobConfig.publisherId}, DIRECT, f08c47fec0942fa0\n`);
});

app.get('/api/admob/config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    ...runtimeAdMobConfig,
    appAdsTxtLine: `google.com, ${runtimeAdMobConfig.publisherId}, DIRECT, f08c47fec0942fa0`,
    appAdsTxtUrl: 'https://www.elimika.online/app-ads.txt',
  });
});

app.post('/api/admob/config', requireAdminAuth, (req, res) => {
  const body = (req.body || {}) as Partial<Record<keyof ServerAdMobConfig, unknown>>;

  const nextConfig: ServerAdMobConfig = { ...runtimeAdMobConfig };

  if (body.enabled !== undefined) {
    if (typeof body.enabled !== 'boolean') {
      return res.status(400).json({ error: 'Invalid enabled flag.' });
    }
    nextConfig.enabled = body.enabled;
  }

  if (body.testMode !== undefined) {
    if (typeof body.testMode !== 'boolean') {
      return res.status(400).json({ error: 'Invalid testMode flag.' });
    }
    nextConfig.testMode = body.testMode;
  }

  if (body.publisherId !== undefined) {
    if (typeof body.publisherId !== 'string' || !ADMOB_PUBLISHER_ID_REGEX.test(body.publisherId.trim())) {
      return res.status(400).json({
        error: 'Invalid AdMob Publisher ID format (expected pub-XXXXXXXXXXXXXXXX or ca-pub-XXXXXXXXXXXXXXXX).',
      });
    }
    nextConfig.publisherId = normalizeAdMobPublisherId(body.publisherId);
  }

  if (body.androidAppId !== undefined) {
    if (typeof body.androidAppId !== 'string') {
      return res.status(400).json({ error: 'Invalid Android AdMob App ID.' });
    }
    const cleaned = body.androidAppId.trim();
    if (cleaned !== '' && !ADMOB_APP_ID_REGEX.test(cleaned)) {
      return res.status(400).json({
        error: 'Invalid Android AdMob App ID (expected ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY).',
      });
    }
    nextConfig.androidAppId = cleaned;
  }

  const unitFields: Array<['bannerUnitId' | 'interstitialUnitId' | 'rewardedUnitId', string]> = [
    ['bannerUnitId', 'Banner Ad Unit ID'],
    ['interstitialUnitId', 'Interstitial Ad Unit ID'],
    ['rewardedUnitId', 'Rewarded Ad Unit ID'],
  ];

  for (const [key, label] of unitFields) {
    if (body[key] !== undefined) {
      if (typeof body[key] !== 'string') {
        return res.status(400).json({ error: `Invalid ${label}.` });
      }
      const cleaned = (body[key] as string).trim();
      if (cleaned !== '' && !ADMOB_UNIT_ID_REGEX.test(cleaned)) {
        return res.status(400).json({
          error: `Invalid ${label} (expected ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY).`,
        });
      }
      nextConfig[key] = cleaned;
    }
  }

  runtimeAdMobConfig = nextConfig;
  const appAdsTxtLine = `google.com, ${runtimeAdMobConfig.publisherId}, DIRECT, f08c47fec0942fa0`;

  try {
    const dir = path.dirname(ADMOB_CONFIG_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(ADMOB_CONFIG_PATH, JSON.stringify(runtimeAdMobConfig, null, 2), 'utf-8');
  } catch {
    // non-fatal on read-only tmpfs
  }

  try {
    const publicAppAdsPath = path.resolve(__dirname, 'public', 'app-ads.txt');
    const publicRoot = path.resolve(__dirname, 'public');
    if (publicAppAdsPath.startsWith(publicRoot) && fs.existsSync(publicRoot)) {
      fs.writeFileSync(publicAppAdsPath, `${appAdsTxtLine}\n`, 'utf-8');
    }
  } catch {
    // non-fatal on read-only deployment container
  }

  return res.json({
    ok: true,
    config: runtimeAdMobConfig,
    appAdsTxtLine,
    appAdsTxtUrl: 'https://www.elimika.online/app-ads.txt',
  });
});

app.get('/assets/aistudio/:filename', (req, res) => {
  const rawFilename = String(req.params.filename || '').trim();
  if (
    !rawFilename ||
    rawFilename.length > 180 ||
    path.basename(rawFilename) !== rawFilename ||
    rawFilename.includes('..') ||
    !/^[a-zA-Z0-9_.\-() ]+$/.test(rawFilename)
  ) {
    return res.status(400).send('Invalid filename');
  }
  const allowedRoot = path.resolve(__dirname, 'public', 'assets', 'aistudio');
  const localAssetPath = path.resolve(allowedRoot, rawFilename);
  if (
    localAssetPath.startsWith(allowedRoot + path.sep) &&
    fs.existsSync(localAssetPath) &&
    fs.statSync(localAssetPath).isFile()
  ) {
    return res.sendFile(localAssetPath);
  }
  const driveId = LEGACY_AISTUDIO_PDF_DRIVE_MAP[rawFilename];
  if (driveId) {
    return res.redirect(302, `https://drive.google.com/file/d/${driveId}/view?usp=drive_link`);
  }
  return res.status(404).send('Not found');
});

// Attachment export endpoints so Capacitor Android APKs, Android WebView, iOS Safari/PWA,
// and mobile browsers receive a genuine Content-Disposition: attachment HTTP GET/POST response.
const ALLOWED_EXPORT_MIMES: Record<string, string> = {
  'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
};

interface ValidatedExportPayload {
  mimeType: string;
  safeFilename: string;
  fileBuf: Buffer;
}

interface PreparedExportEntry extends ValidatedExportPayload {
  expiresAt: number;
}

const PREPARED_EXPORT_TTL_MS = 5 * 60 * 1000;
const MAX_PREPARED_EXPORTS = 40;
const MAX_PREPARED_EXPORT_BYTES = 50 * 1024 * 1024;
const preparedExportFiles = new Map<string, PreparedExportEntry>();
let preparedExportTotalBytes = 0;

function matchesExpectedExportSignature(mimeType: string, buf: Buffer): boolean {
  if (buf.byteLength < 8) return false;
  if (mimeType === 'application/pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
    return buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
  }
  if (mimeType === 'application/msword') {
    const isOle2 = buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0;
    if (isOle2) return true;
    const head = buf.subarray(0, 128).toString('utf8').replace(/^\ufeff/, '').trimStart().toLowerCase();
    return head.startsWith('<html') || head.startsWith('<!doctype html');
  }
  return false;
}

function validateAndParseExportPayload(
  body: Record<string, unknown> | undefined
): { ok: true; data: ValidatedExportPayload } | { ok: false; error: string } {
  const rawMime =
    typeof body?.mimeType === 'string' ? body.mimeType.split(';')[0].trim().toLowerCase() : '';
  const expectedExt = ALLOWED_EXPORT_MIMES[rawMime];
  if (!expectedExt) {
    return { ok: false, error: 'Unsupported export file type.' };
  }

  const rawBase64 = typeof body?.base64Data === 'string' ? body.base64Data : '';
  if (!rawBase64 || rawBase64.length > 11 * 1024 * 1024) {
    return { ok: false, error: 'Missing or oversized export payload.' };
  }

  const cleanBase64 = rawBase64.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleanBase64)) {
    return { ok: false, error: 'Invalid base64 export payload.' };
  }

  const fileBuf = Buffer.from(cleanBase64, 'base64');
  if (fileBuf.byteLength === 0 || fileBuf.byteLength > 8 * 1024 * 1024) {
    return { ok: false, error: 'Export file exceeds maximum allowed size.' };
  }

  if (!matchesExpectedExportSignature(rawMime, fileBuf)) {
    return { ok: false, error: 'Export content does not match declared document format.' };
  }

  const rawName = typeof body?.filename === 'string' ? body.filename.trim() : 'Elimika_Document';
  const safeBase =
    rawName
      .replace(/\.[^./\\]+$/, '')
      .replace(/[^a-zA-Z0-9_\- ]+/g, '_')
      .replace(/\s+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 100) || 'Elimika_Document';
  const safeFilename = `${safeBase}${expectedExt}`;

  return {
    ok: true,
    data: {
      mimeType: rawMime,
      safeFilename,
      fileBuf,
    },
  };
}

function prunePreparedExports(incomingBytes = 0): void {
  const now = Date.now();
  for (const [token, entry] of preparedExportFiles.entries()) {
    if (now > entry.expiresAt) {
      preparedExportFiles.delete(token);
      preparedExportTotalBytes = Math.max(0, preparedExportTotalBytes - entry.fileBuf.byteLength);
    }
  }
  while (
    preparedExportFiles.size >= MAX_PREPARED_EXPORTS ||
    (preparedExportFiles.size > 0 && preparedExportTotalBytes + incomingBytes > MAX_PREPARED_EXPORT_BYTES)
  ) {
    const oldestKey = preparedExportFiles.keys().next().value;
    if (!oldestKey) break;
    const oldest = preparedExportFiles.get(oldestKey);
    preparedExportFiles.delete(oldestKey);
    if (oldest) {
      preparedExportTotalBytes = Math.max(0, preparedExportTotalBytes - oldest.fileBuf.byteLength);
    }
  }
}

function sendExportAttachmentResponse(res: express.Response, payload: ValidatedExportPayload): express.Response {
  res.setHeader('Content-Type', payload.mimeType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${payload.safeFilename}"; filename*=UTF-8''${encodeURIComponent(payload.safeFilename)}`
  );
  res.setHeader('Content-Length', String(payload.fileBuf.byteLength));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', 'sandbox');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).end(payload.fileBuf);
}

app.post('/api/export-file/prepare', publicProxyRateLimiter, (req, res) => {
  const parsed = validateAndParseExportPayload(req.body as Record<string, unknown> | undefined);
  if (!parsed.ok) {
    return res.status(400).json({ error: parsed.error });
  }

  prunePreparedExports(parsed.data.fileBuf.byteLength);
  const token = crypto.randomBytes(24).toString('hex');
  preparedExportFiles.set(token, {
    ...parsed.data,
    expiresAt: Date.now() + PREPARED_EXPORT_TTL_MS,
  });
  preparedExportTotalBytes += parsed.data.fileBuf.byteLength;

  return res.status(200).json({
    ok: true,
    token,
    filename: parsed.data.safeFilename,
    downloadPath: `/api/export-file/${token}/${encodeURIComponent(parsed.data.safeFilename)}`,
  });
});

app.get(['/api/export-file/:token', '/api/export-file/:token/:filename'], publicProxyRateLimiter, (req, res) => {
  const token = typeof req.params.token === 'string' ? req.params.token.trim().toLowerCase() : '';
  if (!/^[a-f0-9]{48}$/.test(token)) {
    return res.status(400).send('Invalid download link.');
  }

  const entry = preparedExportFiles.get(token);
  if (!entry) {
    return res.status(404).send('Download link has expired. Please tap Download again.');
  }
  if (Date.now() > entry.expiresAt) {
    preparedExportFiles.delete(token);
    preparedExportTotalBytes = Math.max(0, preparedExportTotalBytes - entry.fileBuf.byteLength);
    return res.status(404).send('Download link has expired. Please tap Download again.');
  }

  return sendExportAttachmentResponse(res, entry);
});

app.post('/api/export-file', publicProxyRateLimiter, (req, res) => {
  const parsed = validateAndParseExportPayload(req.body as Record<string, unknown> | undefined);
  if (!parsed.ok) {
    return res.status(400).json({ error: parsed.error });
  }

  return sendExportAttachmentResponse(res, parsed.data);
});

// Direct PDF binary download proxy so mobile & desktop browsers save straight to internal storage
app.get('/api/download-pdf', publicProxyRateLimiter, async (req, res) => {
  const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
  const rawFilename = typeof req.query.filename === 'string' ? req.query.filename.trim() : 'Elimika-Document.pdf';
  const cleanFilename =
    rawFilename
      .replace(/[^a-zA-Z0-9_.\- ()]+/g, '_')
      .replace(/\.pdf$/i, '')
      .slice(0, 110) + '.pdf';

  if (!rawUrl || rawUrl.length > 2048) {
    return res.status(400).json({ error: 'Missing or invalid PDF URL' });
  }

  // 1. Check if it maps to a local PDF file in public/
  if (rawUrl.startsWith('/')) {
    const cleanRel = rawUrl.replace(/^\/+/, '').split('?')[0];
    const publicRoot = path.resolve(__dirname, 'public');
    const candidatePath = path.resolve(publicRoot, cleanRel);
    if (
      candidatePath.startsWith(publicRoot + path.sep) &&
      candidatePath.toLowerCase().endsWith('.pdf') &&
      fs.existsSync(candidatePath) &&
      fs.statSync(candidatePath).isFile()
    ) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${cleanFilename}"`);
      return res.sendFile(candidatePath);
    }
  }

  // 2. Check if it is a Google Drive URL or legacy mapped Drive ID
  const driveId = extractDriveFileIdFromUrl(rawUrl);
  if (driveId) {
    // Check in-memory cache first
    const cached = drivePdfCache.get(driveId);
    if (cached && cached.base64Data) {
      const cachedBuf = Buffer.from(cached.base64Data, 'base64');
      if (cachedBuf.byteLength > 100 && cachedBuf.slice(0, 5).toString('ascii') === '%PDF-') {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${cleanFilename}"`);
        res.setHeader('Content-Length', String(cachedBuf.byteLength));
        return res.status(200).end(cachedBuf);
      }
    }

    const candidateUrls = [
      `https://drive.usercontent.google.com/download?id=${encodeURIComponent(driveId)}&export=download&confirm=t`,
      `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}&confirm=t`,
      `https://docs.google.com/document/d/${encodeURIComponent(driveId)}/export?format=pdf`,
    ];

    for (const dlUrl of candidateUrls) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 30000);
        let upstream = await fetch(dlUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: controller.signal,
        });
        const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
        if (contentType.includes('text/html')) {
          const html = await upstream.text();
          const uuidMatch = html.match(/name="uuid"\s+value="([^"]+)"/i);
          const atMatch = html.match(/name="at"\s+value="([^"]+)"/i);
          if (uuidMatch && uuidMatch[1]) {
            let confirmUrl = `https://drive.usercontent.google.com/download?id=${encodeURIComponent(driveId)}&export=download&confirm=t&uuid=${encodeURIComponent(uuidMatch[1])}`;
            if (atMatch && atMatch[1]) {
              confirmUrl += `&at=${encodeURIComponent(atMatch[1])}`;
            }
            upstream = await fetch(confirmUrl, {
              headers: { 'User-Agent': 'Mozilla/5.0' },
              signal: controller.signal,
            });
          } else {
            clearTimeout(timer);
            continue;
          }
        }

        if (!upstream.ok) {
          clearTimeout(timer);
          continue;
        }

        const buf = Buffer.from(await upstream.arrayBuffer());
        clearTimeout(timer);

        // Strictly verify that the downloaded payload is a real PDF binary (%PDF-) and NEVER HTML
        if (buf.byteLength < 100 || buf.slice(0, 5).toString('ascii') !== '%PDF-') {
          continue;
        }

        if (buf.byteLength <= 8 * 1024 * 1024) {
          drivePdfCache.set(driveId, {
            mimeType: 'application/pdf',
            base64Data: buf.toString('base64'),
            fetchedAt: Date.now(),
          });
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${cleanFilename}"`);
        res.setHeader('Content-Length', String(buf.byteLength));
        return res.status(200).end(buf);
      } catch {
        // try next candidate
      }
    }

    return res.status(422).json({ error: 'Upstream Google Drive file did not return a direct PDF binary.' });
  }

  // 3. Direct external HTTPS PDF URL (strictly validated against internal/private hosts)
  if (/^https:\/\//i.test(rawUrl)) {
    const safeUrl = await validateSafeExternalHttpsUrl(rawUrl);
    if (!safeUrl) {
      return res.status(400).json({ error: 'Only public HTTPS PDF URLs are permitted.' });
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      const upstream = await fetch(safeUrl.toString(), {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        redirect: 'manual',
        signal: controller.signal,
      });
      clearTimeout(timer);
      const contentLength = Number(upstream.headers.get('content-length') || 0);
      if (contentLength > 25 * 1024 * 1024) {
        return res.status(413).json({ error: 'PDF exceeds maximum allowed download size (25 MB).' });
      }
      if (upstream.ok) {
        const buf = Buffer.from(await upstream.arrayBuffer());
        if (
          buf.byteLength > 100 &&
          buf.byteLength <= 25 * 1024 * 1024 &&
          buf.slice(0, 5).toString('ascii') === '%PDF-'
        ) {
          res.setHeader('Content-Type', 'application/pdf');
          res.setHeader('Content-Disposition', `attachment; filename="${cleanFilename}"`);
          res.setHeader('Content-Length', String(buf.byteLength));
          return res.status(200).end(buf);
        }
      }
    } catch {
      // ignore error
    }
  }

  return res.status(404).json({ error: 'PDF binary resource not found' });
});

// ==================== TEACHER CLASSROOM GAMES: AI QUESTION GENERATOR & PERSISTENCE ====================
const MAX_CLASSROOM_STORE_ENTRIES = 400;
const teacherSavedGamesStore = new Map<string, Record<string, unknown>>();
const teacherGameResultsStore = new Map<string, Record<string, unknown>>();

function trimMapIfNeeded<V>(map: Map<string, V>, maxEntries: number): void {
  while (map.size >= maxEntries) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

app.get('/api/classroom-games/saved', classroomGamesRateLimiter, (_req, res) => {
  return res.json({
    games: Array.from(teacherSavedGamesStore.values()),
  });
});

app.post('/api/classroom-games/saved', classroomGamesRateLimiter, (req, res) => {
  const { game } = (req.body || {}) as { game?: Record<string, unknown> };
  if (!game || typeof game !== 'object' || typeof game.id !== 'string' || !game.id.trim()) {
    return res.status(400).json({ error: 'Valid game object with id is required.' });
  }
  const serializedSize = JSON.stringify(game).length;
  if (serializedSize > 250_000) {
    return res.status(413).json({ error: 'Game payload exceeds maximum allowed size.' });
  }
  const cleanId = game.id.trim().replace(/[^a-zA-Z0-9_.\-]/g, '').slice(0, 120);
  if (!cleanId) {
    return res.status(400).json({ error: 'Invalid game id format.' });
  }
  if (!teacherSavedGamesStore.has(cleanId)) {
    trimMapIfNeeded(teacherSavedGamesStore, MAX_CLASSROOM_STORE_ENTRIES);
  }
  teacherSavedGamesStore.set(cleanId, {
    ...game,
    id: cleanId,
    updatedAt: new Date().toISOString(),
  });
  return res.json({ ok: true, id: cleanId });
});

app.delete('/api/classroom-games/saved/:id', classroomGamesRateLimiter, (req, res) => {
  const cleanId = String(req.params.id || '').trim().replace(/[^a-zA-Z0-9_.\-]/g, '').slice(0, 120);
  if (!cleanId) {
    return res.status(400).json({ error: 'Invalid game id format.' });
  }
  teacherSavedGamesStore.delete(cleanId);
  return res.json({ ok: true, deletedId: cleanId });
});

app.get('/api/classroom-games/results', classroomGamesRateLimiter, (_req, res) => {
  return res.json({
    results: Array.from(teacherGameResultsStore.values()),
  });
});

app.post('/api/classroom-games/results', classroomGamesRateLimiter, (req, res) => {
  const { result } = (req.body || {}) as { result?: Record<string, unknown> };
  if (!result || typeof result !== 'object' || typeof result.id !== 'string' || !result.id.trim()) {
    return res.status(400).json({ error: 'Valid session result with id is required.' });
  }
  const serializedSize = JSON.stringify(result).length;
  if (serializedSize > 120_000) {
    return res.status(413).json({ error: 'Result payload exceeds maximum allowed size.' });
  }
  const cleanId = result.id.trim().replace(/[^a-zA-Z0-9_.\-]/g, '').slice(0, 120);
  if (!cleanId) {
    return res.status(400).json({ error: 'Invalid result id format.' });
  }
  if (!teacherGameResultsStore.has(cleanId)) {
    trimMapIfNeeded(teacherGameResultsStore, MAX_CLASSROOM_STORE_ENTRIES);
  }
  teacherGameResultsStore.set(cleanId, {
    ...result,
    id: cleanId,
    completedAt: typeof result.completedAt === 'string' ? result.completedAt : new Date().toISOString(),
  });
  return res.json({ ok: true, id: cleanId });
});

app.post('/api/classroom-games/generate-ai-questions', aiStandardRateLimiter, async (req, res) => {
  try {
    const {
      cls = 'Form 2',
      subject = 'Basic Mathematics',
      topic = 'ALL',
      subTopic = '',
      difficulty = 'Medium',
      questionType = 'multiple_choice',
      count = 5,
      points = 20,
      teacherPrompt = '',
      excludeSignatures = [],
    } = (req.body || {}) as {
      cls?: string;
      subject?: string;
      topic?: string;
      subTopic?: string;
      difficulty?: 'Easy' | 'Medium' | 'Hard';
      questionType?: 'multiple_choice' | 'true_false' | 'short_answer';
      count?: number;
      points?: number;
      teacherPrompt?: string;
      excludeSignatures?: string[];
    };

    const safeCls = String(cls || 'Form 2').trim().slice(0, 60);
    const safeSubject = String(subject || 'Basic Mathematics').trim().slice(0, 120);
    const safeTopic = String(topic || 'ALL').trim().slice(0, 200);
    const safeSubTopic = String(subTopic || '').trim().slice(0, 200);
    const safeDiff: 'Easy' | 'Medium' | 'Hard' =
      difficulty === 'Easy' || difficulty === 'Hard' ? difficulty : 'Medium';
    const safeType: 'multiple_choice' | 'true_false' | 'short_answer' =
      questionType === 'true_false' || questionType === 'short_answer'
        ? questionType
        : 'multiple_choice';
    const safeCount = Math.max(1, Math.min(15, Number(count) || 5));
    const safePoints = Math.max(1, Math.min(500, Number(points) || 20));
    const safeTeacherPrompt = String(teacherPrompt || '').trim().slice(0, 600);
    const excludedSet = new Set(
      Array.isArray(excludeSignatures)
        ? excludeSignatures.map((s) => String(s || '').toLowerCase())
        : []
    );

    const syllabusTopics = getSyllabusTopicsForClassSubject(safeCls, safeSubject);
    const effectiveTopic =
      safeTopic && safeTopic !== 'ALL' ? safeTopic : syllabusTopics[0] || safeSubject;
    const tbInfo = getTieTextbookChapterContent(safeCls, safeSubject, effectiveTopic);

    const ai = getGenAIClient();
    const generated: Array<{
      id: string;
      signature: string;
      source: 'ai';
      questionType: 'multiple_choice' | 'true_false' | 'short_answer';
      subject: string;
      cls: string;
      topic: string;
      subTopic: string;
      difficulty: 'Easy' | 'Medium' | 'Hard';
      question: string;
      options: string[];
      correctIndex: number;
      shortAnswer: string;
      explanation: string;
      hint: string;
      points: number;
      sourceRef: string;
    }> = [];

    if (ai) {
      try {
        const typeInstruction =
          safeType === 'true_false'
            ? 'Each question MUST be a True/False question where options is strictly ["True", "False"], correctIndex is 0 (for True) or 1 (for False), and shortAnswer is "True" or "False".'
            : safeType === 'short_answer'
            ? 'Each question MUST be a Short-Answer or numerical problem where shortAnswer is a concise 1-to-4 word answer or exact numerical value, and options contains 4 choices with options[0] matching shortAnswer.'
            : 'Each question MUST be a 4-option Multiple-Choice question with 4 distinct choices in options and correctIndex (0 to 3).';

        const promptText = `Generate ${safeCount} authentic, competence-based Tanzanian TIE/NECTA classroom game questions for:
- Class/Form: ${safeCls}
- Subject: ${safeSubject}
- Topic: ${effectiveTopic}
${safeSubTopic ? `- Subtopic: ${safeSubTopic}\n` : ''}- Difficulty: ${safeDiff}
- Question Type: ${safeType}
${safeTeacherPrompt ? `- Teacher Special Focus: ${safeTeacherPrompt}\n` : ''}
Curriculum Context (${tbInfo.bookTitle}):
${(tbInfo.chapterSummaryMarkdown || '').slice(0, 2500)}

CRITICAL RULES:
1. ${typeInstruction}
2. Format all mathematical expressions, fractions (\\frac{a}{b}), exponents (x^2), roots (\\sqrt{x}), and scientific formulas inside inline LaTeX $...$ delimiters.
3. Provide a clear step-by-step worked explanation and a helpful hint for each question.`;

        const jsonText = await generateContentWithQuotaFallback(ai, {
          contents: promptText,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  shortAnswer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  hint: { type: Type.STRING },
                  topic: { type: Type.STRING },
                  subTopic: { type: Type.STRING },
                },
                required: ['question', 'options', 'correctIndex', 'shortAnswer', 'explanation'],
              },
            },
          },
          enableThinking: false,
          timeoutMs: 18000,
        });

        if (jsonText) {
          const parsed = JSON.parse(jsonText);
          if (Array.isArray(parsed)) {
            parsed.forEach((raw, idx) => {
              if (!raw || typeof raw.question !== 'string' || !raw.question.trim()) return;
              const baseSig = computeServerQuestionSignature(raw.question);
              const fullSig = `${safeType}::${baseSig}`;
              if (!baseSig || excludedSet.has(fullSig) || excludedSet.has(baseSig)) return;
              if (generated.some((g) => g.signature === fullSig)) return;

              const opts =
                safeType === 'true_false'
                  ? ['True', 'False']
                  : Array.isArray(raw.options) && raw.options.length >= 2
                  ? raw.options.slice(0, 4).map((o: unknown) => String(o || '').trim())
                  : [String(raw.shortAnswer || 'Correct Answer')];

              const cIdx =
                safeType === 'true_false'
                  ? raw.correctIndex === 1 || String(raw.shortAnswer).toLowerCase() === 'false'
                    ? 1
                    : 0
                  : typeof raw.correctIndex === 'number' &&
                    raw.correctIndex >= 0 &&
                    raw.correctIndex < opts.length
                  ? raw.correctIndex
                  : 0;

              const sAns =
                safeType === 'true_false'
                  ? cIdx === 0
                    ? 'True'
                    : 'False'
                  : String(raw.shortAnswer || opts[cIdx] || opts[0] || '').trim();

              generated.push({
                id: `ai-${Date.now()}-${idx}`,
                signature: fullSig,
                source: 'ai',
                questionType: safeType,
                subject: safeSubject,
                cls: safeCls,
                topic: String(raw.topic || effectiveTopic).trim(),
                subTopic: String(raw.subTopic || safeSubTopic || 'AI Curriculum Exercise').trim(),
                difficulty: safeDiff,
                question: raw.question.trim(),
                options: opts,
                correctIndex: cIdx,
                shortAnswer: sAns,
                explanation: String(raw.explanation || 'Step-by-step TIE solution.').trim(),
                hint: String(raw.hint || `Apply ${effectiveTopic} principles.`).trim(),
                points: safePoints,
                sourceRef: `Elimika AI Generator · ${safeCls} ${safeSubject}`,
              });
            });
          }
        }
      } catch {
        // Fallback below
      }
    }

    // Deterministic curriculum fallback if AI generated fewer than requested
    if (generated.length < safeCount) {
      const fallbackQuiz = buildContentIntegratedQuizQuestions(
        safeCls,
        safeSubject,
        effectiveTopic,
        undefined,
        safeSubTopic || undefined,
        'BOOK'
      );
      for (let i = 0; i < fallbackQuiz.length && generated.length < safeCount; i++) {
        const fq = fallbackQuiz[i];
        const rightOpt = fq.options[fq.correctIndex ?? 0] || fq.options[0] || '';
        const wrongOpt = fq.options[((fq.correctIndex ?? 0) + 1) % fq.options.length] || '';
        const isTrue = i % 2 === 0;
        const qText =
          safeType === 'true_false'
            ? `True or False: For "${fq.question}", the correct answer is ${isTrue ? rightOpt : wrongOpt}.`
            : fq.question;
        const baseSig = computeServerQuestionSignature(qText);
        const fullSig = `${safeType}::${baseSig}`;
        if (!baseSig || excludedSet.has(fullSig) || generated.some((g) => g.signature === fullSig)) {
          continue;
        }
        generated.push({
          id: `ai-curr-${Date.now()}-${i}`,
          signature: fullSig,
          source: 'ai',
          questionType: safeType,
          subject: safeSubject,
          cls: safeCls,
          topic: fq.topic || effectiveTopic,
          subTopic: fq.subTopic || safeSubTopic || 'Curriculum Problem',
          difficulty: safeDiff,
          question: qText,
          options: safeType === 'true_false' ? ['True', 'False'] : [...fq.options],
          correctIndex: safeType === 'true_false' ? (isTrue ? 0 : 1) : fq.correctIndex ?? 0,
          shortAnswer:
            safeType === 'true_false'
              ? isTrue
                ? 'True'
                : 'False'
              : rightOpt.replace(/\$/g, '').trim(),
          explanation: fq.explanation || 'Step-by-step TIE curriculum solution.',
          hint: `Review ${effectiveTopic} in ${safeCls} ${safeSubject}.`,
          points: safePoints,
          sourceRef: `Elimika AI Curriculum Engine · ${safeCls} ${safeSubject}`,
        });
      }
    }

    return res.json({
      questions: generated.slice(0, safeCount),
    });
  } catch (err) {
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to generate AI questions.',
    });
  }
});

// ==================== WRONG WAY REAL-TIME MULTIPLAYER ROOM SERVER + SSE ====================
interface ServerWrongWayRoom {
  roomId: string;
  hostId: string;
  hostName: string;
  guestId: string;
  guestName: string;
  status: 'waiting' | 'playing' | 'finished';
  turnIndex: number;
  starterIndex: number;
  moveCount: number;
  p0R: number;
  p0C: number;
  p0Walls: number;
  p1R: number;
  p1C: number;
  p1Walls: number;
  wallsJson: string;
  winnerIndex: number;
  equalizerPendingIndex: number;
  updatedAt: string;
}

const wrongWayRoomsStore = new Map<string, ServerWrongWayRoom>();
const wrongWaySseClients = new Map<string, Set<express.Response>>();

function broadcastWrongWayRoom(room: ServerWrongWayRoom) {
  const clients = wrongWaySseClients.get(room.roomId);
  if (!clients || clients.size === 0) return;
  const payload = `data: ${JSON.stringify(room)}\n\n`;
  for (const res of clients) {
    try {
      res.write(payload);
    } catch {
      clients.delete(res);
    }
  }
}

app.get('/api/wrong-way/rooms/:roomId', (req, res) => {
  const cleanId = String(req.params.roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toUpperCase()
    .slice(0, 20);
  const room = wrongWayRoomsStore.get(cleanId);
  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }
  return res.json({ room });
});

app.post('/api/wrong-way/rooms', wrongWayRoomsRateLimiter, (req, res) => {
  const body = (req.body || {}) as Partial<ServerWrongWayRoom>;
  const cleanId = String(body.roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toUpperCase()
    .slice(0, 20);
  if (!cleanId) {
    return res.status(400).json({ error: 'Invalid roomId' });
  }
  const existing = wrongWayRoomsStore.get(cleanId);
  // Prevent room host/guest hijacking once players have claimed seats
  if (existing) {
    if (body.hostId && body.hostId !== existing.hostId) {
      return res.status(403).json({ error: 'Cannot alter host identity for an existing room.' });
    }
    if (existing.guestId && body.guestId && body.guestId !== existing.guestId) {
      return res.status(403).json({ error: 'Room already has a joined opponent.' });
    }
  } else {
    trimMapIfNeeded(wrongWayRoomsStore, 500);
  }
  const updated: ServerWrongWayRoom = {
    roomId: cleanId,
    hostId: existing ? existing.hostId : String(body.hostId || 'host').slice(0, 80),
    hostName: String(body.hostName || existing?.hostName || 'Player 1 (Cyan)').slice(0, 60),
    guestId: existing?.guestId
      ? existing.guestId
      : String(body.guestId ?? '').slice(0, 80),
    guestName: String(body.guestName ?? existing?.guestName ?? 'Friend (Pink)').slice(0, 60),
    status:
      body.status === 'playing' || body.status === 'finished' ? body.status : 'waiting',
    turnIndex: body.turnIndex === 1 ? 1 : 0,
    starterIndex: body.starterIndex === 1 ? 1 : 0,
    moveCount: Math.max(0, Math.min(1000, Math.round(Number(body.moveCount) || 0))),
    p0R: Math.max(0, Math.min(10, Math.round(Number(body.p0R) ?? 8))),
    p0C: Math.max(0, Math.min(10, Math.round(Number(body.p0C) ?? 4))),
    p0Walls: Math.max(0, Math.min(20, Math.round(Number(body.p0Walls) ?? 10))),
    p1R: Math.max(0, Math.min(10, Math.round(Number(body.p1R) ?? 0))),
    p1C: Math.max(0, Math.min(10, Math.round(Number(body.p1C) ?? 4))),
    p1Walls: Math.max(0, Math.min(20, Math.round(Number(body.p1Walls) ?? 11))),
    wallsJson: String(body.wallsJson || '[]').slice(0, 15000),
    winnerIndex: Math.max(-1, Math.min(2, Math.round(Number(body.winnerIndex) ?? -1))),
    equalizerPendingIndex: Math.max(
      -1,
      Math.min(1, Math.round(Number(body.equalizerPendingIndex) ?? -1))
    ),
    updatedAt: new Date().toISOString(),
  };

  wrongWayRoomsStore.set(cleanId, updated);
  broadcastWrongWayRoom(updated);
  return res.json({ room: updated });
});

app.get('/api/wrong-way/rooms/:roomId/events', (req, res) => {
  const cleanId = String(req.params.roomId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toUpperCase()
    .slice(0, 20);
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  let set = wrongWaySseClients.get(cleanId);
  if (!set) {
    set = new Set();
    wrongWaySseClients.set(cleanId, set);
  }
  set.add(res);

  const current = wrongWayRoomsStore.get(cleanId);
  if (current) {
    res.write(`data: ${JSON.stringify(current)}\n\n`);
  }

  const keepAlive = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(keepAlive);
    }
  }, 20000);

  req.on('close', () => {
    clearInterval(keepAlive);
    set?.delete(res);
  });
});

async function startServer() {
  const portArgIndex = process.argv.indexOf('--port');
  const cliPort =
    portArgIndex !== -1 && process.argv[portArgIndex + 1]
      ? Number(process.argv[portArgIndex + 1])
      : NaN;
  const hostArgIndex = process.argv.indexOf('--host');
  const cliHost =
    hostArgIndex !== -1 && process.argv[hostArgIndex + 1]
      ? process.argv[hostArgIndex + 1]
      : '';
  const PORT = Number.isFinite(cliPort) && cliPort > 0 ? cliPort : Number(process.env.PORT) || 3000;
  const HOST = cliHost || '0.0.0.0';
  const distPath = path.join(__dirname, 'dist');
  const distIndexPath = path.join(distPath, 'index.html');
  const rootIndexPath = path.join(__dirname, 'index.html');
  const isDevLifecycle = process.env.npm_lifecycle_event === 'dev';
  const isProduction =
    !isDevLifecycle &&
    (process.env.NODE_ENV === 'production' || process.env.npm_lifecycle_event === 'start') &&
    fs.existsSync(distIndexPath);

  const legalPagePaths = new Set([
    '/privacy',
    '/privacy-policy',
    '/privacy.html',
    '/terms',
    '/terms-of-service',
    '/terms.html',
    '/disclaimer',
    '/disclaimer.html',
    '/about',
    '/about-us',
    '/about.html',
    '/contact',
    '/contact-us',
    '/contact.html',
  ]);

  app.use((req, res, next) => {
    if (
      req.path === '/' ||
      req.path === '/index.html' ||
      legalPagePaths.has(req.path) ||
      req.path === '/sw.js' ||
      req.path === '/manifest.json' ||
      req.path === '/manifest.webmanifest' ||
      /^\/workbox-.*\.js$/i.test(req.path)
    ) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  // Dedicated standalone HTML pages for Google Play Console, AdSense & public visitors
  const sendPublicHtmlPage = (filename: string): express.RequestHandler => (_req, res, next) => {
    const filePath = path.join(__dirname, 'public', filename);
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.sendFile(filePath);
    }
    return next();
  };

  app.get(['/privacy', '/privacy-policy', '/privacy.html'], sendPublicHtmlPage('privacy.html'));
  app.get(['/terms', '/terms-of-service', '/terms.html'], sendPublicHtmlPage('terms.html'));
  app.get(['/disclaimer', '/disclaimer.html'], sendPublicHtmlPage('disclaimer.html'));
  app.get(['/about', '/about-us', '/about.html'], sendPublicHtmlPage('about.html'));
  app.get(['/contact', '/contact-us', '/contact.html'], sendPublicHtmlPage('contact.html'));

  app.use(express.static(path.join(__dirname, 'public')));

  // Fallback handler when a stale cached index.html on a mobile PWA requests an older hashed /assets/*.css file
  const serveFallbackAssetIfNeeded = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.method !== 'GET') return next();
    if (/^\/assets\/.*\.css$/i.test(req.path)) {
      const requestedPath = path.join(distPath, req.path);
      if (fs.existsSync(requestedPath)) {
        res.setHeader('Content-Type', 'text/css; charset=utf-8');
        return res.sendFile(requestedPath);
      }
      const assetsDir = path.join(distPath, 'assets');
      if (fs.existsSync(assetsDir)) {
        const cssFiles = fs
          .readdirSync(assetsDir)
          .filter((f) => f.endsWith('.css'))
          .sort((a, b) => {
            const statA = fs.statSync(path.join(assetsDir, a)).mtimeMs;
            const statB = fs.statSync(path.join(assetsDir, b)).mtimeMs;
            return statB - statA;
          });
        if (cssFiles.length > 0) {
          res.setHeader('Content-Type', 'text/css; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, must-revalidate');
          return res.sendFile(path.join(assetsDir, cssFiles[0]));
        }
      }
      // If running in dev mode without dist/assets, redirect CSS request to Vite's /src/index.css
      const srcCssPath = path.join(__dirname, 'src', 'index.css');
      if (!isProduction && fs.existsSync(srcCssPath)) {
        return res.redirect(302, '/src/index.css');
      }
      return res.status(404).type('text/css').send('/* Stylesheet not found */');
    }
    return next();
  };

  if (!isProduction) {
    // Also serve dist/assets if present in dev so cached PWA clients requesting /assets/index-*.css still get valid CSS
    if (fs.existsSync(path.join(distPath, 'assets'))) {
      app.use('/assets', express.static(path.join(distPath, 'assets'), { fallthrough: true }));
    }
    app.use(serveFallbackAssetIfNeeded);

    const vitePromise = import('vite')
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: { middlewareMode: true, hmr: false, ws: false },
          appType: 'spa',
        })
      )
      .catch((err) => {
        console.error('Failed to initialize Vite middleware:', err);
        throw err;
      });
    // Prevent Node unhandledRejection crash if Vite init rejects before first request
    vitePromise.catch(() => {});

    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    app.use(express.static(distPath));
    app.use(serveFallbackAssetIfNeeded);
    app.get('*', (req, res, next) => {
      // Never serve text/html index.html for missing static assets (.css, .js, .png, etc.)
      if (/^\/assets\//i.test(req.path) || /\.(?:css|js|mjs|map|png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf)$/i.test(req.path)) {
        return res.status(404).end();
      }
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      if (fs.existsSync(distIndexPath)) {
        return res.sendFile(distIndexPath, (err) => {
          if (err) next();
        });
      }
      if (fs.existsSync(rootIndexPath)) {
        return res.sendFile(rootIndexPath);
      }
      return res.status(404).send('Not found');
    });
  }

  const httpServer = app.listen(PORT, HOST, () => {
    console.log(`Elimika Tanzania server listening on http://${HOST}:${PORT}`);
    setTimeout(() => {
      void ensureServerQuestionBankSeeded();
    }, 500);
  });
  httpServer.on('error', (err) => {
    console.error(`Server failed to bind ${HOST}:${PORT}:`, err);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
  });
}

export { app };
export default app;
