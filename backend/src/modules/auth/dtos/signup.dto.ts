import { z } from 'zod';

export const signupSchema = z.object({
    email: z
        .string()
        .email('Invalid email address')
        .max(255, 'Email must be at most 255 characters')
        .transform((val) => val.toLowerCase().trim()),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .max(128, 'Password must be at most 128 characters')
        .regex(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])/,
            'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
        ),
    firstName: z
        .string()
        .min(1, 'First name is required')
        .max(100, 'First name must be at most 100 characters')
        .trim(),
    lastName: z
        .string()
        .min(1, 'Last name is required')
        .max(100, 'Last name must be at most 100 characters')
        .trim(),
    agreementAccepted: z.literal(true, {
        errorMap: () => ({ message: 'You must accept the terms and conditions' }),
    }),
    agreementVersion: z.string().max(20).optional().default('1.0'),
});

export type SignupDto = z.infer<typeof signupSchema>;
