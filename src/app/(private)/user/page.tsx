'use client'

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import Header from '@/components/Header';
import { UserButton } from "@clerk/nextjs";

export default function UserHome() {
    const { user, isLoaded } = useUser();
    const [syncComplete, setSyncComplete] = useState(false);

    useEffect(() => {
    const syncIfNeeded = async () => {
        if (!isLoaded || !user || syncComplete) return;

        try {
            // Get custom fields from sessionStorage
            const signupDataStr = sessionStorage.getItem('signupData');
            const signupData = signupDataStr ? JSON.parse(signupDataStr) : {};
            
            console.log('Syncing user data:', signupData);
            
            await fetch('http://localhost:3000/api/users', {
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
                    orgs: signupData.organizations || '',
                    role: 'borrower'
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
        <>
            <Header 
                titleColor="var(--neutral-light)" 
                headerColor="var(--primary)"
                rightContent={<UserButton />}
            />
            <div className="w-screen h-screen flex flex-col justify-center bg-white">
                <div className="px-[10%] mb-6" style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-h1)",color: "var(--primary)", fontWeight: "var(--weight-regular: 400)"}}>
                    <p>Welcome, User</p>
                </div>
                <div className="px-[10%]">
                    {/* Tab Navigation */}
                    <div className="flex gap-4 mb-8">
                        <button
                        className="flex-1 py-4 px-4 rounded-full border-2 border-[var(--neutral-dark)]"
                        style={{
                            backgroundColor: "var(--accent-1)",
                            fontFamily: "var(--font-display)",
                            fontSize: "var(--fs-btn)",
                            fontWeight: "var(--weight-regular)",
                            boxShadow: "5px 5px 0 var(--neutral-dark)" 
                        }}
                        >
                        Borrow Items
                        </button>

                        <button 
                        className="flex-1 py-4 px-4 rounded-full border-2 border-[var(--neutral-dark)]"
                        style={{
                            backgroundColor: "var(--accent-2)",
                            fontFamily: "var(--font-display)",
                            fontSize: "var(--fs-btn)",
                            fontWeight: "var(--weight-regular)",
                            boxShadow: "5px 5px 0 var(--neutral-dark)" 
                        }}
                        >
                            Return Items
                        </button>
                    </div>

                    <hr className="border-t border-gray-300 mb-12" />

                    {/* Borrowed Items Section */}
                    <div >
                        <div className="flex justify-between items-center mb-4">
                            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-sub)", fontWeight: "var(--weight-regular)"}}>Borrowed Items</h2>
                            <a href="#" style={{ fontFamily: "var(--font-display)", fontSize: "var(--fs-help)", fontWeight: "var(--weight-regular)"}}>View Borrow History</a>
                        </div>

                        {/* Item List */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2 px-8 border-2 border-gray-300 rounded-full">
                                <div>
                                <p style={{fontFamily: "var(--font-display)", fontSize: "var(--fs-p)",fontWeight: "var(--weight-regular)"}}>
                                        IKEA Ceramic Plates x 10
                                    </p>
                                    <p style={{fontFamily: "var(--font-display)", fontSize: "18px",fontWeight: "var(--weight-regular)"}}>
                                        Due January 1, 2025
                                    </p>
                                </div>
                                <button className="py-2 px-8 rounded-full" style={{backgroundColor: "var(--secondary-1)",boxShadow: "5px 5px 0 var(--neutral-dark)" , fontSize: "var(--fs-p)",fontWeight: "var(--weight-regular)", color: "var(--neutral-light)" }}>
                                    Return Now
                                </button>
                            </div>

                            <div className="flex justify-between items-center py-2 px-8 border-2 border-gray-300 rounded-full">
                                <div>
                                <p style={{fontFamily: "var(--font-display)", fontSize: "var(--fs-p)",fontWeight: "var(--weight-regular)"}}>
                                        IKEA Ceramic Plates x 10
                                    </p>
                                    <p style={{fontFamily: "var(--font-display)", fontSize: "18px",fontWeight: "var(--weight-regular)"}}>
                                        Due January 1, 2025
                                    </p>
                                </div>
                                <button className="py-2 px-8 rounded-full" style={{backgroundColor: "var(--secondary-1)", boxShadow: "5px 5px 0 var(--neutral-dark)" , fontSize: "var(--fs-p)",fontWeight: "var(--weight-regular)", color: "var(--neutral-light)" }}>
                                    Return Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}