import type { ErrorCode, OperationalEvent } from './errors';

export type LogLevel = 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  event: OperationalEvent | string;
  timestamp: string;
  environment: string;
  requestId?: string;
  route?: string;
  method?: string;
  durationMs?: number;
  status?: number;
  errorCode?: ErrorCode;
  dependency?: string;
  commit?: string;
  meta?: Record<string, unknown>;
}

const REDACTED = '[REDACTED]';

const SENSITIVE_KEY_PATTERN =
  /^(?:name|email|phone|subject|message|password|token|secret|api[-_]?key|authorization|cookie|cookies|ip|clientip|user[-_]?agent|stack|rawbody|replyto|to|from|resend[-_]?api[-_]?key|contact[-_]?email|contact[-_]?from[-_]?email|supabase[-_]?service[-_]?role[-_]?key|supabase[-_]?anon[-_]?key|service[-_]?role[-_]?key|encrypted[-_]?credentials|seo[-_]?token[-_]?encryption[-_]?key|cron[-_]?secret|bing[-_]?webmaster[-_]?api[-_]?key|google[-_]?client[-_]?secret|refresh[-_]?token|access[-_]?token|code[-_]?verifier|client[-_]?secret)$/i;

const RESEND_KEY_PATTERN = /\bre_[A-Za-z0-9_]{8,}\b/g;
const SUPABASE_SECRET_PATTERN = /\bsb_secret_[A-Za-z0-9_-]{8,}\b/g;
const GOOGLE_OAUTH_TOKEN_PATTERN = /\b(?:ya29\.[A-Za-z0-9._-]+|1\/\/[A-Za-z0-9._-]+|GOCSPX-[A-Za-z0-9_-]+)\b/g;
const JWT_PATTERN = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g;
const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_OR_REF_PATTERN = /\b(ENQ-\d{4}-\d{6,8})\b|\+?\d[\d\s()-]{6,}\d/g;
const BEARER_PATTERN = /\bBearer\s+[A-Za-z0-9._-]+/gi;

export function getDeploymentMeta(): { environment: string; commit?: string } {
  const environment = process.env.VERCEL_ENV?.trim() || process.env.NODE_ENV || 'development';
  const sha = process.env.VERCEL_GIT_COMMIT_SHA?.trim();
  return {
    environment,
    ...(sha ? { commit: sha.slice(0, 7) } : {}),
  };
}

export function redactSensitiveString(input: string): string {
  return input
    .replace(RESEND_KEY_PATTERN, REDACTED)
    .replace(SUPABASE_SECRET_PATTERN, REDACTED)
    .replace(GOOGLE_OAUTH_TOKEN_PATTERN, REDACTED)
    .replace(JWT_PATTERN, REDACTED)
    .replace(BEARER_PATTERN, `Bearer ${REDACTED}`)
    .replace(EMAIL_PATTERN, REDACTED)
    .replace(PHONE_OR_REF_PATTERN, (_match, enqRef?: string) => enqRef ?? REDACTED);
}

export function redactSensitiveValue(value: unknown): unknown {
  if (typeof value === 'string') {
    return redactSensitiveString(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveValue(item));
  }
  if (value && typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, entryVal] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        clean[key] = REDACTED;
      } else {
        clean[key] = redactSensitiveValue(entryVal);
      }
    }
    return clean;
  }
  return value;
}

export type LogSink = (level: LogLevel, serialized: string) => void;

function defaultLogSink(level: LogLevel, serialized: string): void {
  if (level === 'error') {
    console.error(serialized);
  } else if (level === 'warn') {
    console.warn(serialized);
  } else {
    console.info(serialized);
  }
}

export function createLogger(sink: LogSink = defaultLogSink) {
  const emit = (
    level: LogLevel,
    payload: Omit<LogEntry, 'level' | 'timestamp' | 'environment' | 'commit'>
  ): LogEntry => {
    const deployment = getDeploymentMeta();
    const safeMeta = payload.meta
      ? (redactSensitiveValue(payload.meta) as Record<string, unknown>)
      : undefined;

    const entry: LogEntry = {
      level,
      event: redactSensitiveString(String(payload.event)),
      timestamp: new Date().toISOString(),
      environment: deployment.environment,
      ...(deployment.commit ? { commit: deployment.commit } : {}),
      ...(payload.requestId ? { requestId: payload.requestId } : {}),
      ...(payload.route ? { route: payload.route } : {}),
      ...(payload.method ? { method: payload.method } : {}),
      ...(typeof payload.durationMs === 'number' ? { durationMs: payload.durationMs } : {}),
      ...(typeof payload.status === 'number' ? { status: payload.status } : {}),
      ...(payload.errorCode ? { errorCode: payload.errorCode } : {}),
      ...(payload.dependency ? { dependency: payload.dependency } : {}),
      ...(safeMeta ? { meta: safeMeta } : {}),
    };

    sink(level, JSON.stringify(entry));
    return entry;
  };

  return {
    info: (payload: Omit<LogEntry, 'level' | 'timestamp' | 'environment' | 'commit'>) =>
      emit('info', payload),
    warn: (payload: Omit<LogEntry, 'level' | 'timestamp' | 'environment' | 'commit'>) =>
      emit('warn', payload),
    error: (payload: Omit<LogEntry, 'level' | 'timestamp' | 'environment' | 'commit'>) =>
      emit('error', payload),
  };
}

export const logger = createLogger();
