import nodemailer, { Transporter } from 'nodemailer';
import { env, logger } from '../../config';

class MailService {
    private transporter: Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: env.SMTP_HOST,
            port: env.SMTP_PORT,
            secure: env.SMTP_PORT === 465,
            auth: {
                user: env.SMTP_USER,
                pass: env.SMTP_PASS,
            },
        });
    }

    async verifyConnection(): Promise<boolean> {
        try {
            await this.transporter.verify();
            logger.info('✅ SMTP connection verified');
            return true;
        } catch (error) {
            logger.warn('⚠️ SMTP connection failed — emails will not be sent', {
                error: error instanceof Error ? error.message : 'Unknown error',
            });
            return false;
        }
    }

    private async sendMail(to: string, subject: string, html: string): Promise<void> {
        try {
            await this.transporter.sendMail({
                from: env.SMTP_FROM,
                to,
                subject,
                html,
            });
            logger.info(`Email sent to ${to}: ${subject}`);
        } catch (error) {
            logger.error(`Failed to send email to ${to}`, {
                error: error instanceof Error ? error.message : 'Unknown error',
            });
            throw error;
        }
    }

    async sendOtpEmail(to: string, otp: string): Promise<void> {
        const subject = 'Your Verification Code';
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Verification Code</h2>
        <p>Your one-time verification code is:</p>
        <div style="background: #f4f4f4; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2563eb;">${otp}</span>
        </div>
        <p style="color: #666;">This code expires in ${env.OTP_EXPIRY_MINUTES} minutes.</p>
        <p style="color: #999; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
      </div>
    `;
        await this.sendMail(to, subject, html);
    }

    async sendWelcomeEmail(to: string, name: string): Promise<void> {
        const subject = 'Welcome to Our Platform!';
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome, ${name}!</h2>
        <p>Your account has been successfully verified. You can now log in and start using the platform.</p>
        <p style="color: #666;">If you have any questions, feel free to reach out to our support team.</p>
      </div>
    `;
        await this.sendMail(to, subject, html);
    }

    async sendAlertEmail(to: string, subject: string, data: Record<string, unknown>): Promise<void> {
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #e11d48;">Security Alert</h2>
        <p>${subject}</p>
        <pre style="background: #f4f4f4; padding: 16px; border-radius: 8px; overflow: auto;">${JSON.stringify(data, null, 2)}</pre>
        <p style="color: #666;">If this was you, you can safely ignore this email. Otherwise, please secure your account immediately.</p>
      </div>
    `;
        await this.sendMail(to, `Security Alert: ${subject}`, html);
    }

    async sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
        const subject = 'Password Reset Request';
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset</h2>
        <p>You requested a password reset. Use the following token:</p>
        <div style="background: #f4f4f4; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <code style="font-size: 16px;">${resetToken}</code>
        </div>
        <p style="color: #999; font-size: 12px;">If you didn't request a password reset, please ignore this email.</p>
      </div>
    `;
        await this.sendMail(to, subject, html);
    }
}

export const mailService = new MailService();
