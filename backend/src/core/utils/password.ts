import bcrypt from 'bcryptjs';
import { securityConfig } from '../../config';

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, securityConfig.bcrypt.saltRounds);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}
