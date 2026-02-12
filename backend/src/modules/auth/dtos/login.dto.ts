import { z } from 'zod';

export const loginSchema = z.object({
    email: z
        .string()
        .email('Invalid email address')
        .transform((val) => val.toLowerCase().trim()),
    password: z.string().min(1, 'Password is required'),
    deviceFingerprint: z.string().max(255).optional(),
    deviceName: z.string().max(255).optional(),
    deviceType: z.string().max(50).optional(),
    os: z.string().max(100).optional(),
    browser: z.string().max(100).optional(),
});

export type LoginDto = z.infer<typeof loginSchema>;
