"use client";

import Header from "@/components/Header";
import UserMenu from "@/components/UserMenu";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  // Redirect non-admins to user dashboard
  useEffect(() => {
    if (!isLoaded) return;
    const role = user?.publicMetadata?.role as string | undefined;
    if (role !== "admin") {
      router.replace("/user");
    }
  }, [isLoaded, user?.publicMetadata?.role, router]);

  // Handle loading state for Clerk
  if (!isLoaded) return null;

  // Don't render admin UI if not admin (redirect in progress)
  const role = user?.publicMetadata?.role as string | undefined;
  if (role !== "admin") return null;

  const userName = user?.firstName && user?.lastName 
    ? `${user.firstName} ${user.lastName}` 
    : user?.username || "User";

  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.username?.[0]?.toUpperCase() || "U";

  // Helper to determine link styles
  const getLinkStyle = (href: string) => {
    if (pathname == href) {
      return `px-6 py-2 rounded-full shadow-[4px_4px_0_0_#08455A] text-center text-nav text-(--neutral-light) transition bg-secondary`;
    }
    return `px-6 py-2 rounded-full text-nav transition text-primary hover:text-secondary`;
  };

  return (
    <div>
      <Header 
        titleColor='var(--secondary-1)' 
        headerColor="#FFF"
        homeHref="/admin"
        rightContent={
          <>
            <nav className="flex gap-6 items-center flex-1 justify-center">
              <Link href="/admin" className={getLinkStyle("/admin")}>
                Track Inventory
              </Link>
              <Link href="/admin/borrows" className={getLinkStyle("/admin/borrows")}>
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