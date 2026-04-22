// No redirect yet; shell only. Flip on later by importing requireSignedIn()
export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-rows-[auto_1fr]">
      {/* <AppTopbar /> */}
      <div className="min-w-0">
        {/* <AppSidebar /> */}
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
