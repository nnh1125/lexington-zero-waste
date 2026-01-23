'use client'

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import bg from '../../../../(public)/home_bg.png';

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
        <div className="w-screen h-screen flex flex-col justify-center bg-white">
            
            <div
                className="flex flex-col justify-around min-h-screen bg-neutral-light text-primary bg-cover items-center"
                style={{ backgroundImage: `url(${bg.src})` }}>
                <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[750px] max-w-[90%]"
                    style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}>
                    <div className="flex flex-col justify-around px-[10%] items-center">
                        <h2 className="text-h1 text-primary">Select Dates</h2>
                        <hr className="border-t border-gray-300 w-[750px] max-w-[85%] h-px bg-red-300 mb-12 items-center" />
                    </div>
                </div>
            </div>
        </div>
    );
}