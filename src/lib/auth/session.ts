import { db } from '@/lib/db';
import { sessions, users } from '@/lib/db/schema';
import { eq, and, gt } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { SESSION_DURATION_HOURS } from '@/lib/constants';

export async function validateCredentials(username: string, password: string) {
  const [user] = await db.select().from(users).where(eq(users.username, username));
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.password_hash);
  return valid ? user : null;
}

export async function createSession(userId: number): Promise<string> {
  const token = uuidv4();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_HOURS * 60 * 60 * 1000).toISOString();
  await db.insert(sessions).values({ id: token, user_id: userId, expires_at: expiresAt });
  return token;
}

export async function validateSession(token: string) {
  const [session] = await db.select().from(sessions)
    .where(and(eq(sessions.id, token), gt(sessions.expires_at, new Date().toISOString())));
  return session ?? null;
}

export async function destroySession(token: string) {
  await db.delete(sessions).where(eq(sessions.id, token));
}
