import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import hpp from 'hpp';
import { env, securityConfig } from './config';
import {
    requestLoggerMiddleware,
    traceMiddleware,
    rateLimiterMiddleware,
    ipBanMiddleware,
    csrfMiddleware,
    csrfTokenHandler,
} from './core/middleware';
import { globalErrorHandler } from './core/errors';
import { NotFoundError } from './core/errors';
import apiRouter from './routes';

const app = express();

// ── Trust proxy (MUST be first — before any middleware that reads req.ip) ──
app.set('trust proxy', 1);

// ── Security Middleware ───────────────────────
app.use(helmet());
app.use(
    cors({
        origin: securityConfig.cors.origin,
        credentials: securityConfig.cors.credentials,
        methods: securityConfig.cors.methods,
        allowedHeaders: securityConfig.cors.allowedHeaders,
    }),
);
app.use(hpp());

// ── Body Parsing ──────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── Compression ───────────────────────────────
app.use(compression());

// ── Global Middleware Pipeline ────────────────
// 1. Request logger (log incoming request metadata)
app.use(requestLoggerMiddleware);

// 2. Trace (attach trace ID)
app.use(traceMiddleware);

// 3. Rate limiter (global)
app.use(rateLimiterMiddleware());

// 4. IP ban check
app.use(ipBanMiddleware);

// 5. CSRF protection (double-submit cookie)
//    Exempt auth endpoints that use Bearer tokens instead of cookies
app.use(csrfMiddleware({
    exemptPrefixes: [
        `${env.API_PREFIX}/auth/`,   // signup, login, refresh, etc.
        `${env.API_PREFIX}/health`,   // health check
    ],
}));


// ── CSRF Token Endpoint ──────────────────────
app.get(`${env.API_PREFIX}/csrf-token`, csrfTokenHandler);

// ── API Routes ────────────────────────────────
app.use(env.API_PREFIX, apiRouter);

// ── 404 Handler ───────────────────────────────
app.use((_req, _res, next) => {
    next(new NotFoundError('Route not found'));
});

// ── Global Error Handler ──────────────────────
app.use(globalErrorHandler);

export default app;
