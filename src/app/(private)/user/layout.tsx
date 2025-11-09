// When ready: await requireRole(['user','admin']);
export default async function UserLayout({ children }: { children: React.ReactNode }) {
  return <div className="space-y-4">{children}</div>;
}
