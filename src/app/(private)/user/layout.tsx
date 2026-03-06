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
        rightContent={
       <div className="flex ml-auto text-nav text-black items-center">
          <Link
            href="/user/borrow/dates"
            className="px-8 text-primary hover:text-secondary transition-colors"
          >
            Borrow
          </Link>

          <Link
            href="/user/return"
            className="px-8 text-primary hover:text-secondary transition-colors"
          >
            Return
          </Link>

          <Link
            href="/user/borrow-history"
            className="px-8 text-primary hover:text-secondary transition-colors"
          >
            History
          </Link>
                    <p className="px-8 text-primary pr-80">Information</p>
                    <UserMenu userName={userName} initials={initials} /> 
                  </div>
                  
                }
              />
      <div className="space-y-4">{children}</div>
    </div>
  );
}
