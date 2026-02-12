import { z } from 'zod';

export const verifyOtpSchema = z.object({
    email: z
        .string()
        .email('Invalid email address')
        .transform((val) => val.toLowerCase().trim()),
    code: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^\d+$/, 'OTP must be numeric'),
    purpose: z.enum(['EMAIL_VERIFICATION', 'PASSWORD_RESET', 'LOGIN_2FA']),
});

export type VerifyOtpDto = z.infer<typeof verifyOtpSchema>;
