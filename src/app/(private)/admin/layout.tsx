import Header from "@/components/Header";
import UserMenu from "@/components/UserMenu";
import Link from "next/link";
import { currentUser } from "@clerk/nextjs/server";

// When ready: import { requireRole } from '@/lib/auth'; await requireRole(['admin']);
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const userName = user?.firstName && user?.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : user?.username || "User";
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.username?.[0]?.toUpperCase() || "U";
  
  return (
    <div>
      <Header 
        titleColor='var(--secondary-1)' 
        headerColor="#FFF"
        homeHref="/admin"
        rightContent={
          <>
            <nav className="flex gap-6 items-center flex-1 justify-center">
              <Link href="/admin" className="px-6 py-2 rounded-full bg-secondary text-nav text-surface hover:bg-secondary-dark transition">
                Track Inventory
              </Link>
              <Link href="/admin/borrows" className="text-primary text-nav hover:text-secondary transition">
                Track Borrows
              </Link>
              <Link href="/admin/information" className="text-primary text-nav  hover:text-secondary transition">
                Manage Information
              </Link>
            </nav>
            <UserMenu userName={userName} initials={initials} />
          </>
        }
      />
      {children}
    </div>
  );
}
