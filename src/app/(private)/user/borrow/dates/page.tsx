'use client'

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import bg from '../../../../(public)/home_bg.png';

export default function UserHome() {
    const { user, isLoaded } = useUser();
    const [syncComplete, setSyncComplete] = useState(false);

    useEffect(() => {
        const initDatepicker = () => {
            const HSDatepicker = (window as any).HSDatepicker;
            
            if (HSDatepicker) {
                console.log('HSDatepicker class found, initializing...');
                
                // Find all datepicker elements and initialize
                const datepickers = document.querySelectorAll('.hs-datepicker');
                datepickers.forEach((el, index) => {
                    console.log(`Initializing datepicker ${index}`, el);
                    new HSDatepicker(el);
                });
            } else {
                console.log('HSDatepicker class not found');
                // Try autoInit as fallback
                if ((window as any).HSStaticMethods) {
                    (window as any).HSStaticMethods.autoInit();
                }
            }
        };
        
        // Try multiple times
        const t1 = setTimeout(initDatepicker, 500);
        const t2 = setTimeout(initDatepicker, 1000);
        
        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
        };
    }, []);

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

    return (
        <>
            <div className="w-screen h-screen flex flex-col justify-center bg-white"> 
                
                <div
                    className="flex flex-col justify-around min-h-screen bg-neutral-light text-primary bg-cover items-center"
                    style={{ backgroundImage: `url(${bg.src})` }}>
                    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[1228px]"
                        style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}>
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
                                    {/* <input 
                                        className="hs-datepicker py-3 px-4 block w-full bg-white border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                                        type="text" 
                                        placeholder="Select pickup date"
                                        data-hs-datepicker='{"type":"default","dateMin":"2026-01-29"}'
                                    /> */}
                                </div>
                                <div className = "grid w-[257px] max-w-[25%]">
                                    <p className="text-help">Return</p>
                                    <p className="text-sub">before 12pm</p>
                                    {/* <input 
                                        className="hs-datepicker py-3 px-4 block w-full bg-white border border-gray-300 rounded-lg text-sm text-gray-800 placeholder:text-gray-500 focus:border-blue-500 focus:ring-blue-500"
                                        type="text" 
                                        placeholder="Select return date"
                                        data-hs-datepicker='{"type":"default","dateMin":"2026-01-29"}'
                                    /> */}
                                </div>
                            </div>
                            <div className="w-[1000px] h-[500px]">
                                <style>
                                    .hs-datepicker:hover {
                                        color: green;
                                        
                                    }
                                </style>
                                {/* Datepicker */}
                                <input className="hs-datepicker py-3 px-4 block w-full bg-white border-gray-200 rounded-lg sm:text-sm text-gray-800 placeholder:text-gray-500 focus:border-blue-700 focus:ring-blue-700 disabled:opacity-50 disabled:pointer-events-none"
                                type="text" placeholder="Select day"
                                data-hs-datepicker='{
                                "applyUtilityClasses": true,
                                "type": "multiple",
                                "displayDatesOutside": false,
                                "selectionDatesMode": "multiple-ranged",
                                "displayMonthsCount": 2,
                                "dateMax": "2050-12-31",
                                "styles": {
                                        "customSelect": {
                                            "shared": {
                                                "toggleClasses": "hs-select-disabled:pointer-events-none hs-select-disabled:opacity-50 relative py-1 px-2 flex text-nowrap w-full cursor-pointer bg-layer text-start text-sm focus:outline-hidden focus:opacity-80 before:absolute before:inset-0 before:z-1"
                                            },
                                            "months": {
                                                "toggleClasses": "text-sub text-black font-sans"
                                            },
                                            "years": {
                                                "toggleClasses": "text-sub text-black font-sans"
                                            },
                                            "days": {
                                                "toggleClasses": "text-sub text-black font-sans"
                                            }
                                        }
                                    },
                                "layouts": {
                                    "multiple": "<div class=\"relative flex flex-col\"><div class=\"absolute top-2 start-2\"><#CustomArrowPrev /></div><div class=\"absolute top-2 end-2\"><#CustomArrowNext /></div><div class=\"sm:flex\" data-vc=\"grid\"><#Multiple><div class=\"p-3 space-y-0.5 --single-month\" data-vc=\"column\"><div class=\"pb-3\" data-vc=\"header\"><div class=\"flex justify-center items-center gap-x-1\" data-vc-header=\"content\"><#CustomMonth /><span class=\"text-foreground\">/</span><#CustomYear /></div></div><div data-vc=\"wrapper\"><div data-vc=\"content\"><#Week /><#Dates /></div></div></div><#/Multiple></div></div>"
                                },

                                "mode": "custom-select",
                                "inputModeOptions": {
                                    "itemsSeparator": "/"
                                    },
                                "templates": {
                                    "arrowPrev": "<button style=\"z-index: 99999; position: relative; left: 50px;\" data-vc-arrow=\"prev\" /><svg className=\"shrink-0 size-4\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\" strokeLinejoin=\"round\"><path d=\"m15 18-6-6 6-6\"></path></svg></button>",
                                    "arrowNext": "<button style=\"position: relative; left: 550px; visibility: visible; z-index: 99999\" data-vc-arrow=\"next\"><svg className=\"shrink-0 size-4\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" strokeWidth=\"2\" strokeLinecap=\"round\" strokeLinejoin=\"round\"><path d=\"m9 18 6-6-6-6\"></path></svg></button>"
                                    }
                                }'/>
                                {/* End Datepicker */}
                            </div>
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

