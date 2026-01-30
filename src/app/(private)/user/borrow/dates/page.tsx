'use client'

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import bg from '../../../../(public)/home_bg.png';

/* Vanilla Calendar Imports */
// import "tailwindcss";

/* Preline UI */
// import "../../../../node_modules/preline/variants.css";
// import "../../../../node_modules/preline/src/plugins/datepicker/styles.css";

/* Plugins */
// plugin "@tailwindcss/forms";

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
            <div className="w-screen h-screen flex flex-col justify-center bg-white"> 
                
                <div
                    className="flex flex-col justify-around min-h-screen bg-neutral-light text-primary bg-cover items-center"
                    style={{ backgroundImage: `url(${bg.src})` }}>
                    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[1228px]"
                        style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}>
                            {/* Datepicker */}
                            <input className="hs-datepicker py-3 px-4 block w-full bg-white border-gray-200 rounded-lg sm:text-sm text-gray-800 placeholder:text-gray-500 focus:border-blue-700 focus:ring-blue-700 disabled:opacity-50 disabled:pointer-events-none"
                            type="text" placeholder="Select day"
                            data-hs-datepicker='{
                                "type": "default",
                                "applyUtilityClasses": true,
                                "dateMax": "2050-12-31",
                                "mode": "custom-white",
                                "templates": {
                                "arrowPrev": "<button data-vc-arrow=\"prev\" /><svg className=\"shrink-0 size-4\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\" strokeLinejoin=\"round\"><path d=\"m15 18-6-6 6-6\"></path></svg></button>",
                                "arrowNext": "<button data-vc-arrow=\"next\"><svg className=\"shrink-0 size-4\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\" strokeLinejoin=\"round\"><path d=\"m9 18 6-6-6-6\"></path></svg></button>"
                                }
                            }'>
                                </input>
                            {/* End Datepicker */}
                        <div className="flex flex-col justify-around px-[10%] items-center gap-4 w-[100%] m-0 p-0">
                            <div className="w-[100%]">
                                <h2 className="text-h1 text-primary">Select Dates</h2>
                            </div>
                            <hr className="border-t border-gray-300 w-[100%] h-px bg-gray-300 mb-5 mx-auto" />
                            <div className ="flex flex-row justify-between w-[100%]">
                                <div className = "text-help w-[50%]">
                                    Duration (weeks)
                                    <div className = "border-2 border-gray-300 h-[49px] w-[100px] rounded-[10px]">
                                    </div>
                                </div>
                                <div className = "grid w-[257px] max-w-[25%]">
                                    <p className="text-help">Pick Up</p>
                                    <p className="text-sub">after 12pm</p>
                                </div>
                                <div className = "grid w-[257px] max-w-[25%]">
                                    <p className="text-help">Return</p>
                                    <p className="text-sub">before 12pm</p>
                                </div>
                            </div>
                            {/* Datepicker */}
                            <input className="hs-datepicker py-3 px-4 block w-full bg-white border-gray-200 rounded-lg sm:text-sm text-gray-800 placeholder:text-gray-500 focus:border-blue-700 focus:ring-blue-700 disabled:opacity-50 disabled:pointer-events-none"
                            type="text" placeholder="Select day"
                            data-hs-datepicker='{
                                "type": "default",
                                "applyUtilityClasses": true,
                                "dateMax": "2050-12-31",
                                "mode": "custom-white",
                                "templates": {
                                "arrowPrev": "<button data-vc-arrow=\"prev\" /><svg className=\"shrink-0 size-4\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\" strokeLinejoin=\"round\"><path d=\"m15 18-6-6 6-6\"></path></svg></button>",
                                "arrowNext": "<button data-vc-arrow=\"next\"><svg className=\"shrink-0 size-4\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\" strokeLinejoin=\"round\"><path d=\"m9 18 6-6-6-6\"></path></svg></button>"
                                }
                            }'>
                                </input>
                            {/* End Datepicker */}
                            <button
                            className="flex-1 py-4 px-4 rounded-full border-2 border-primary text-btn text-primary bg-accent"
                            style={{
                                boxShadow: "5px 5px 0 var(--neutral-dark)" 
                            }}
                            >
                            Continue
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

