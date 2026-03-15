import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from '../types';
import {
    createUser,
    findUserByEmail,
    saveRefreshToken,
} from '../repositories/users';

const ACCESS_SECRET = process.env.JWT_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_EXPIRES = '15m';
const REFRESH_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function signAccess(payload: JwtPayload) {
    return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}

function signRefresh(payload: JwtPayload) {
    return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}

export async function register(email: string, password: string) {
    const existing = await findUserByEmail(email);
    if (existing) throw Object.assign(new Error('Email already in use'), { status: 409 });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser(email, passwordHash);

    return issueTokens(user);
}

export async function login(email: string, password: string) {
    const user = await findUserByEmail(email);
    if (!user) throw Object.assign(new Error('Invalid credentials'), { status: 401 });

    const valid = bcrypt.compare(password, user.passwordHash);
    if (!valid) throw Object.assign(new Error('Invalid credentials'), { status: 401 });

    return issueTokens(user);
}

async function issueTokens(user: { id: number; email: string }) {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);
    const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_MS);
    await saveRefreshToken(user.id, refreshToken, expiresAt);
    return { accessToken, refreshToken };
}
