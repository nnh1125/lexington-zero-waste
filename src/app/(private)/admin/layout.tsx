"use client";

import Header from "@/components/Header";
import UserMenu from "@/components/UserMenu";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoaded } = useUser();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Redirect non-admins to user dashboard
  useEffect(() => {
    if (!isLoaded) return;
    const role = user?.publicMetadata?.role as string | undefined;
    if (role !== "admin") {
      router.replace("/user");
    }
  }, [isLoaded, user?.publicMetadata?.role, router]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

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

  const getLinkStyle = (href: string) => {
    if (pathname == href) {
      return `px-6 py-2 rounded-full shadow-[4px_4px_0_0_#08455A] text-center text-nav text-(--neutral-light) transition bg-secondary`;
    }
    return `px-6 py-2 rounded-full text-nav transition text-primary hover:text-secondary`;
  };

  const getMobileLinkStyle = (href: string) => {
    if (pathname == href) {
      return `block px-4 py-3 text-nav font-semibold text-secondary border-l-4 border-secondary bg-secondary/5`;
    }
    return `block px-4 py-3 text-nav text-primary hover:text-secondary hover:bg-ink-100 transition-colors`;
  };

  return (
    <div>
      <Header
        titleColor='var(--secondary-1)'
        headerColor="#FFF"
        homeHref="/admin"
        bottomContent={
          <>
            {/* Desktop nav */}
            <nav className="hidden sm:flex gap-6 items-center flex-1 justify-center"> 
              <Link href="/admin" className={getLinkStyle("/admin")}>
                Track Inventory
              </Link>
              <Link href="/admin/borrows" className={getLinkStyle("/admin/borrows")}>
                Track Borrows
              </Link>
              <Link href="/admin/returns" className={getLinkStyle("/admin/returns")}>
                Approve Returns
              </Link>
            </nav>
          </>
        }
        rightContent={
          <>

            <UserMenu userName={userName} initials={initials} />

            {/* Hamburger button — mobile only */}
            <button
              className="sm:hidden ml-2 p-2 rounded-md text-primary hover:bg-ink-100 transition-colors"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              )}
            </button>
          </>
        }
      />

      {/* Mobile nav drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-white border-b border-ink-200 shadow-md">
          <nav className="flex flex-col py-2">
            <Link href="/admin" className={getMobileLinkStyle("/admin")}>
              Track Inventory
            </Link>
            <Link href="/admin/borrows" className={getMobileLinkStyle("/admin/borrows")}>
              Track Borrows
            </Link>
            <Link href="/admin/information" className={getMobileLinkStyle("/admin/information")}>
              Manage Information
            </Link>
          </nav>
        </div>
      )}

      {children}
    </div>
  );
}