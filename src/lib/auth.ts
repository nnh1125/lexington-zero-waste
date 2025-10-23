import { headers } from 'next/headers';

/** Flip this to true when Clerk is wired */
const enabled = process.env.ENABLE_AUTH === 'true';

type Role = 'admin' | 'user';

export async function requireSignedIn() {
  if (!enabled) return { userId: 'mock-user' }; // no-op
  // TODO: switch to Clerk:
  // const { userId } = auth();
  // if (!userId) throw new Error('UNAUTHENTICATED');
  // return { userId };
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

  // TODO: replace with real lookup (Clerk userId -> DB role)
  // const { userId } = auth(); ...
  return { userId: 'mock-user', role: 'user' as Role };
}
