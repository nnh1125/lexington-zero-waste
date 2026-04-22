"use client";

import { SignOutButton } from "@clerk/nextjs";
import { useState, useRef, useEffect } from "react";

interface UserMenuProps {
  userName: string;
  initials: string;
  role?: string;
}

export default function UserMenu({ userName, initials, role }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative shrink-0 ${isOpen ? "z-[120]" : ""}`} ref={menuRef}>
      <div className="flex items-center justify-end gap-3">
        <div className="min-w-0 text-right">
          <div className="max-w-[72px] break-words text-[14px] font-semibold leading-tight text-neutral-dark sm:max-w-[120px] sm:text-base">{userName}</div>
          {role && <div className="text-sm text-ink-500">{role}</div>}
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-12 h-12 rounded-full bg-ink-200 flex items-center justify-center hover:bg-ink-300 transition cursor-pointer"
        >
          <span className="text-neutral-dark font-semibold">{initials}</span>
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 top-full z-[140] mt-2 w-48 rounded-lg border border-ink-200 bg-white py-2 shadow-lg">
          <div className="px-4 py-2 border-b border-ink-200">
            <div className="font-semibold text-neutral-dark text-sm">{userName}</div>
            {role && <div className="text-xs text-ink-500">{role}</div>}
          </div>
          <SignOutButton>
            <button className="w-full text-left px-4 py-2 text-sm text-neutral-dark hover:bg-ink-100 transition">
              Log Out
            </button>
          </SignOutButton>
        </div>
      )}
    </div>
  );
}
