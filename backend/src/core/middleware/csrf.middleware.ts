import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { securityConfig, logger } from '../../config';

const CSRF_COOKIE_NAME = '_csrf';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_TOKEN_LENGTH = 32;

// Methods that require CSRF validation (state-changing)
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Generate a cryptographically random CSRF token.
 */
function generateCsrfToken(): string {
    return crypto.randomBytes(CSRF_TOKEN_LENGTH).toString('hex');
}

/**
 * Constant-time string comparison to prevent timing attacks.
 */
function safeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

/**
 * CSRF Protection Middleware — Double Submit Cookie Pattern
 *
 * How it works:
 * 1. On every request, if no CSRF cookie exists, set one.
 * 2. For unsafe methods (POST/PUT/PATCH/DELETE), require the client
 *    to send the same token in the `X-CSRF-Token` header.
 * 3. Compare cookie value and header value using constant-time comparison.
 *
 * The client should:
 * - Read the `_csrf` cookie value using JavaScript
 * - Include it as `X-CSRF-Token` header on state-changing requests
 *
 * Exempt paths can be configured (e.g., public API endpoints
 * that use Bearer token auth rather than cookies).
 */
export function csrfMiddleware(options?: {
    exemptPaths?: string[];
    exemptPrefixes?: string[];
}): (req: Request, res: Response, next: NextFunction) => void {
    const exemptPaths = new Set(options?.exemptPaths ?? []);
    const exemptPrefixes = options?.exemptPrefixes ?? [];

    return (req: Request, res: Response, next: NextFunction): void => {
        // 1. Ensure CSRF cookie is always set
        let csrfCookie = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;

        if (!csrfCookie) {
            csrfCookie = generateCsrfToken();
            res.cookie(CSRF_COOKIE_NAME, csrfCookie, {
                httpOnly: false, // Client JS must be able to read this
                secure: securityConfig.cookie.secure,
                sameSite: securityConfig.cookie.sameSite,
                path: '/',
                maxAge: 24 * 60 * 60 * 1000, // 24 hours
            });
        }

        // 2. For safe methods (GET, HEAD, OPTIONS), skip validation
        if (!UNSAFE_METHODS.has(req.method)) {
            return next();
        }

        // 3. Check exempt paths
        if (exemptPaths.has(req.path)) {
            return next();
        }

        // 4. Check exempt prefixes
        for (const prefix of exemptPrefixes) {
            if (req.path.startsWith(prefix)) {
                return next();
            }
        }

        // 5. Validate: header token must match cookie token
        const headerToken = req.headers[CSRF_HEADER_NAME] as string | undefined;

        if (!headerToken) {
            logger.warn('CSRF token missing from header', {
                path: req.path,
                method: req.method,
                ip: req.ip,
            });
            res.status(403).json({
                success: false,
                error: {
                    code: 'CSRF_TOKEN_MISSING',
                    message: 'CSRF token missing. Include X-CSRF-Token header.',
                },
            });
            return;
        }

        if (!safeCompare(headerToken, csrfCookie)) {
            logger.warn('CSRF token mismatch', {
                path: req.path,
                method: req.method,
                ip: req.ip,
            });
            res.status(403).json({
                success: false,
                error: {
                    code: 'CSRF_TOKEN_INVALID',
                    message: 'CSRF token invalid. Refresh the page and try again.',
                },
            });
            return;
        }

        next();
    };
}

/**
 * GET /csrf-token — endpoint to fetch a fresh CSRF token.
 * Useful for SPAs that need to get the initial token via API.
 */
export function csrfTokenHandler(req: Request, res: Response): void {
    let token = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;

    if (!token) {
        token = generateCsrfToken();
        res.cookie(CSRF_COOKIE_NAME, token, {
            httpOnly: false,
            secure: securityConfig.cookie.secure,
            sameSite: securityConfig.cookie.sameSite,
            path: '/',
            maxAge: 24 * 60 * 60 * 1000,
        });
    }

    res.status(200).json({ success: true, data: { csrfToken: token } });
}
