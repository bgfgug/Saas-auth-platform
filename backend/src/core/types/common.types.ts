// ── Standard API Response ─────────────────────

export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    meta?: PaginationMeta;
    traceId?: string;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    meta: PaginationMeta;
}

// ── Pagination Query ──────────────────────────

export interface PaginationQuery {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

// ── Audit Action Types ────────────────────────

export type AuditAction =
    | 'SIGNUP'
    | 'LOGIN'
    | 'LOGOUT'
    | 'OTP_VERIFY'
    | 'OTP_REQUEST'
    | 'TOKEN_REFRESH'
    | 'PASSWORD_CHANGE'
    | 'PASSWORD_RESET'
    | 'PROFILE_UPDATE'
    | 'ROLE_ASSIGN'
    | 'ROLE_REVOKE'
    | 'IP_BAN'
    | 'IP_UNBAN'
    | 'USER_BAN'
    | 'USER_UNBAN'
    | 'SESSION_REVOKE'
    | 'PERMISSION_CHANGE';

export type AuditStatus = 'SUCCESS' | 'FAILURE' | 'BLOCKED';

// ── OTP Purpose Types ─────────────────────────

export type OtpPurpose = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'LOGIN_2FA';

// ── HTTP Method Type ──────────────────────────

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
