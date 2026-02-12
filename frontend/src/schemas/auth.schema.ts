import { z } from 'zod';

// ── Auth Schemas (mirrored from backend DTOs) ──

export const signupSchema = z.object({
  email: z.string().email('Invalid email address').max(255),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])/,
      'Must contain uppercase, lowercase, number, and special character',
    ),
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  agreementAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must accept the terms',
  }),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  deviceFingerprint: z.string().optional(),
  deviceName: z.string().optional(),
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6, 'OTP must be 6 digits').regex(/^\d+$/, 'Must be numeric'),
  purpose: z.enum(['EMAIL_VERIFICATION', 'PASSWORD_RESET', 'LOGIN_2FA']),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const resendOtpSchema = z.object({
  email: z.string().email(),
  purpose: z.string(),
});

// ── Inferred Types ──

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResendOtpInput = z.infer<typeof resendOtpSchema>;
