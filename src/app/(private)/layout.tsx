// No redirect yet; shell only. Flip on later by importing requireSignedIn()
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-rows-[auto_1fr]">
      {/* <AppTopbar /> */}
      <div className="grid grid-cols-[240px_1fr]">
        {/* <AppSidebar /> */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
