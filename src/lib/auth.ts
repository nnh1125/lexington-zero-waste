import { headers } from 'next/headers';

const enabled = process.env.ENABLE_AUTH === 'true';

type Role = 'admin' | 'user';

export async function requireSignedIn() {
  if (!enabled) return { userId: 'mock-user' }; // no-op
  return { userId: 'mock-user' };
}

export async function requireRole(allowed: Role[]) {
  if (!enabled) {
    // mock role via env or header override
    const h = await headers();
    const viaHeader = (h.get('x-mock-role') as Role) || null;
    const role = (viaHeader || process.env.DEFAULT_ROLE || 'user') as Role;
    if (!allowed.includes(role)) throw new Error('FORBIDDEN');
    return { userId: 'mock-user', role };
  }

  return { userId: 'mock-user', role: 'user' as Role };
}
