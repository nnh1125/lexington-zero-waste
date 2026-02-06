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
    <div className="relative" ref={menuRef}>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="font-semibold text-neutral-dark">{userName}</div>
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
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-ink-200 py-2 z-50">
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
