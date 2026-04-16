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
    <div className="min-h-screen">
      <Header 
        titleColor='var(--secondary-1)' 
        headerColor="#FFF"
        homeHref="/user"
        rightContent={
        <div className="flex w-full justify-between items-center gap-[1vw] min-w-0">
          <nav className="hidden lg:flex gap-[6vw] items-center justify-self-start justify-center text-nav text-primary leading-none min-h-12 pl-[10vw]">
            <Link href="/user/borrow/dates" className="py-2 hover:text-secondary transition-colors">
              Borrow
            </Link>
            <Link href="/user/return" className="py-2 hover:text-secondary transition-colors">
              Return
            </Link>
            <Link href="/user/borrow-history" className="py-2 hover:text-secondary transition-colors">
              History
            </Link>
            <Link href="/user/information" className="py-2 hover:text-secondary transition-colors">
              Information
            </Link>
          </nav>
          <div className="ml-auto whitespace-nowrap shrink-0">
            <UserMenu userName={userName} initials={initials} />
          </div>
        </div>
              
        }
      />
      <div className="space-y-4">{children}</div>
    </div>
  );
}
