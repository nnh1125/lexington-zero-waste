import Header from "@/components/Header";
import UserMenu from "@/components/UserMenu";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";

// When ready: await requireRole(['user','admin']);
export default async function UserLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const userName = user?.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : (user?.firstName || user?.username || "User");
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.username?.[0]?.toUpperCase() || "U";

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Header 
        titleColor='var(--secondary-1)' 
        headerColor="#FFF"
        homeHref="/user"
        rightContent={
          <div className="shrink-0">
            <UserMenu userName={userName} initials={initials} />
          </div>
        }
        bottomContent={
          <nav className="flex w-full min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-2 text-nav text-primary leading-none md:w-auto md:flex-nowrap md:gap-x-4 lg:gap-6">
            <Link href="/user/borrow/dates" className="px-2 py-1 text-center transition-colors hover:text-secondary sm:px-3 sm:py-2 lg:px-6">
              Borrow
            </Link>
            <Link href="/user/return" className="px-2 py-1 text-center transition-colors hover:text-secondary sm:px-3 sm:py-2 lg:px-6">
              Return
            </Link>
            <Link href="/user/borrow-history" className="px-2 py-1 text-center transition-colors hover:text-secondary sm:px-3 sm:py-2 lg:px-6">
              History
            </Link>
            <Link href="/user/information" className="px-2 py-1 text-center transition-colors hover:text-secondary sm:px-3 sm:py-2 lg:px-6">
              Information
            </Link>
          </nav>
          <div className="ml-auto whitespace-nowrap shrink-0">
            <UserMenu userName={userName} initials={initials} />
          </div>
        </div>
              
        }
      />
      <div className="relative z-0 space-y-4 overflow-x-hidden">{children}</div>
    </div>
  );
}
