// When ready: import { requireRole } from '@/lib/auth'; await requireRole(['admin']);
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="space-y-4">{children}</div>;
}
