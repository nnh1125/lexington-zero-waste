"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/user/borrow/dates", label: "Borrow", match: (path: string) => path.startsWith("/user/borrow") },
  { href: "/user/return", label: "Return", match: (path: string) => path.startsWith("/user/return") },
  { href: "/user/borrow-history", label: "History", match: (path: string) => path === "/user/borrow-history" },
  { href: "/user/information", label: "Information", match: (path: string) => path.startsWith("/user/information") },
];

export default function UserNav() {
  const pathname = usePathname();

  const getLinkClassName = (href: string, match: (path: string) => boolean) => {
    if (match(pathname)) {
      return "px-2 py-1 text-center text-nav text-(--neutral-light) bg-secondary rounded-full shadow-[4px_4px_0_0_#08455A] transition-colors sm:px-3 sm:py-2 lg:px-6";
    }
    return "px-2 py-1 text-center text-nav text-primary transition-colors hover:text-secondary sm:px-3 sm:py-2 lg:px-6";
  };

  return (
    <nav className="flex w-full min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-2 md:w-auto md:flex-nowrap md:gap-x-4 lg:gap-6">
      {links.map(({ href, label, match }) => (
        <Link key={href} href={href} className={getLinkClassName(href, match)}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
