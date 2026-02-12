type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const isDev = import.meta.env.DEV;

function formatMessage(level: LogLevel, message: string, context?: Record<string, unknown>): string {
  const ts = new Date().toISOString();
  const ctx = context ? ` ${JSON.stringify(context)}` : '';
  return `[${ts}] [${level.toUpperCase()}] ${message}${ctx}`;
}

export const logger = {
  debug(message: string, context?: Record<string, unknown>): void {
    if (isDev) console.debug(formatMessage('debug', message, context));
  },
  info(message: string, context?: Record<string, unknown>): void {
    console.info(formatMessage('info', message, context));
  },
  warn(message: string, context?: Record<string, unknown>): void {
    console.warn(formatMessage('warn', message, context));
  },
  error(message: string, context?: Record<string, unknown>): void {
    // Never log sensitive data (passwords, tokens)
    const safeCtx = context ? { ...context } : undefined;
    if (safeCtx) {
      delete safeCtx['password'];
      delete safeCtx['token'];
      delete safeCtx['accessToken'];
      delete safeCtx['refreshToken'];
    }
    console.error(formatMessage('error', message, safeCtx));
  },
};
