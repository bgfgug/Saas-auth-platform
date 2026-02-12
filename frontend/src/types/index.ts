// ── API Response Types ──

export interface ApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
  traceId?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  traceId?: string;
}

// ── Auth Types ──

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenJti: string;
  refreshTokenJti: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
}

export interface LoginResult {
  tokens: TokenPair;
  user: AuthUser;
  sessionId: string;
}

export interface SignupResult {
  userId: string;
  email: string;
  message: string;
}

export interface RefreshResult {
  tokens: TokenPair;
}

// ── User Types ──

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roles: string[];
}

export interface UserSession {
  id: string;
  ipAddress: string;
  userAgent: string | null;
  deviceName: string | null;
  isRevoked: boolean;
  lastActiveAt: string;
  createdAt: string;
  expiresAt: string;
}

export interface UserDevice {
  id: string;
  fingerprint: string;
  deviceName: string | null;
  deviceType: string | null;
  os: string | null;
  browser: string | null;
  lastIpAddress: string | null;
  lastUsedAt: string;
  isTrusted: boolean;
  createdAt: string;
}

// ── Admin Types ──

export interface AdminUserView {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isEmailVerified: boolean;
  isActive: boolean;
  isBanned: boolean;
  bannedReason: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  roles: string[];
}

export interface IpBlacklistEntry {
  id: string;
  ipAddress: string;
  reason: string | null;
  bannedBy: string | null;
  expiresAt: string | null;
  createdAt: string;
}

// ── Audit Types ──

export interface AuditLogEntry {
  id: string;
  userId: string | null;
  action: string;
  resource: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  status: string;
  metadata: Record<string, unknown> | null;
  traceId: string | null;
  createdAt: string;
  userEmail?: string;
}

export interface AuditAnalytics {
  totalEvents: number;
  byAction: Record<string, number>;
  byStatus: Record<string, number>;
  topIps: Array<{ ip: string; count: number }>;
}

// ── API Error Types ──

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
    traceId?: string;
  };
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
}
