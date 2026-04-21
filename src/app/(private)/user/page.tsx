'use client'

import BorrowsBox from "@/components/BorrowsBox";
import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import ReturnsBox from "@/components/ReturnsBox";

import { useMediaQuery } from 'react-responsive';

type ItemType = {
  dishwareId: string;
  dishware: {
    name: string;
    primaryImageUrl?: string | null;
  };
  qtyRequested: number;
}

type Borrow = {
  id: string;
  items: ItemType[];
  pickupAt: string;
  returnDueAt: string;
  status?: string;
}

export default function UserHome() {
    const { user, isLoaded } = useUser();
    const [syncComplete, setSyncComplete] = useState(false);
    const [hasBorrows, sethasBorrows] = useState(true);
    const [data, setData] = useState<Borrow[]>([]);
    const [hasReturnToday, setHasReturnToday] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const confirmed = searchParams.get("confirmed");
    const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

    const closeBanner = () => {
        router.replace("/user"); // removes query param
    };

    const refetchBorrows = async () => {
      const res = await fetch("/api/borrows?limit=5&activeOnly=true");
      const json = await res.json();
      const borrows = Array.isArray(json.borrows) ? json.borrows : [];
      setData(borrows);
      sethasBorrows(borrows.length > 0);
      const today = new Date();
      setHasReturnToday(borrows.some((borrow: Borrow) => new Date(borrow.returnDueAt) <= today));
    };

    useEffect(() => {
      refetchBorrows();
    }, []);

    useEffect(() => {
    const syncIfNeeded = async () => {
        if (!isLoaded || !user || syncComplete) return;

        try {
            // Get custom fields from sessionStorage
            const signupDataStr = sessionStorage.getItem('signupData');
            const signupData = signupDataStr ? JSON.parse(signupDataStr) : {};
            
            console.log('Syncing user data:', signupData);
            
            await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    clerkId: user.id,
                    email: user.primaryEmailAddress?.emailAddress,
                    name: user.firstName,
                    phone: signupData.phone || '',
                    city: signupData.city || '',
                    state: signupData.state || '',
                    zipCode: signupData.zipCode || '',
                    orgs: signupData.organizations || ''
                    // Do NOT send role here - it would overwrite Clerk metadata.
                    // Admins can land on /user; we must not downgrade their role.
                    // New signups get role from dashboard or DB default.
                })
            });

            // Clear sessionStorage after successful sync
            sessionStorage.removeItem('signupData');
            setSyncComplete(true);
        } catch (err) {
            console.error("Sync error:", err);
            // Still clear and mark complete to avoid retry loops
            sessionStorage.removeItem('signupData');
            setSyncComplete(true);
        }
    };

    syncIfNeeded();
}, [user, isLoaded, syncComplete]);

    // Your normal dashboard UI
    return (
        <div className="w-screen min-h-screen flex flex-col bg-white pb-40">
            {confirmed === "borrow" || confirmed === "return" ? (
                <div className="relative w-screen left-1/2 -translate-x-1/2 bg-secondary px-8 pt-2 flex items-center justify-center gap-3 rounded-none">
                    <span className="text-btn text-white">Your {confirmed === "borrow" ? "borrow" : "return"} has been confirmed.</span>
                    <button onClick={closeBanner} className="text-btn text-white hover:opacity-80 transition-opacity p-1" aria-label="Dismiss">✕</button>
                </div>
            ) : null}
            <div className="px-[10%]">
                {/* Welcome Message */}
                <div className="mt-8 flex justify-center">
                    <h1 className="text-title text-primary">Welcome, {user?.firstName || "User"}</h1>
                </div>

                {/* Tab Navigation */}
                <div className={isMobile ? "flex flex-col gap-8 mb-8 mt-2" : "flex gap-8 mb-8 mt-2"}>
                    <Link
                      href="/user/borrow/dates"
                      className="flex-1 py-4 px-4 rounded-full border-2 bg-accent-1 border-primary text-btn text-primary bg-accent text-center max-h-[8vh]"
                      style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
                    >
                      Borrow Items
                    </Link>

                    <Link
                      href="/user/return"
                      className="flex-1 py-4 px-4 rounded-full border-2 border-primary text-btn text-primary bg-accent-2 text-center max-h-[8vh]"
                      style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
                    >
                      Return Items
                    </Link>
                </div>

                <hr className="border-t border-gray-300 mb-12" />

                {/* Return Today Section */}
                {hasReturnToday && (
                  <div className="flex flex-col mb-[4vh]">
                    <h2 className="text-h1 text-primary mb-4">Return Today</h2> {/* Added a small margin bottom */}
                    
                    {/* CHANGE: Added flex-col and gap-6 to stack them vertically */}
                    <div className="flex flex-col gap-6 w-full">
                        {data?.map((borrow) => (
                          new Date(borrow.returnDueAt) <= new Date() ? (
                            <ReturnsBox
                              key={borrow.id}
                              borrowId={borrow.id}
                              items={borrow.items}
                              pickupAt={borrow.pickupAt}
                              returnDueAt={borrow.returnDueAt}
                            />
                          ) : null
                        ))}
                    </div>
                  </div>
                )}

                {/* Borrowed Items Section */}
                <div className="flex flex-col p-0">
                    <div className="flex flex-row justify-between items-center">
                      <h2 className="text-h1 text-primary ">Recently Borrowed</h2>
                        <Link
                          href="/user/borrow-history"
                          className="text-primary underline hover:text-secondary transition-colors"
                          style={{
                            fontFamily: "var(--font-display)",
                            fontSize: "var(--fs-help)",
                            fontWeight: "var(--weight-regular)",
                          }}
                        >
                          View Borrow History
                        </Link>
                    </div>
                  </div>
                {hasBorrows ? (
                  <div className="flex flex-col gap-12">
                    {data?.[0] && (
                      <BorrowsBox 
                        borrowId={data[0].id}
                        items={data[0].items}
                        pickupAt={data[0].pickupAt}
                        returnDueAt={data[0].returnDueAt}
                        status={data[0].status}
                        onCancelSuccess={refetchBorrows}
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <Image
                      className="min-w-[700px] w-[90vw] h-auto"
                      src="/burrow.png"
                      width={1528}
                      height={557}
                      alt="No Recent Borrows"
                    />
                  </div>
                )}
            </div>
        </div>
    );
}
