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
                            </div>
                            <div className = "grid w-[257px] max-w-[25%]">
                                <p className="text-help">Return</p>
                                <p className="text-sub">before 12pm</p>
                            </div>
                        </div>
                        <div className="hs-datepicker py-3 px-4 block w-full border-gray-200 rounded-lg sm:text-sm focus:border-blue-600 focus:ring-blue-600 disabled:opacity-50 disabled:pointer-events-none" data-hs-datepicker='{
                            "inputMode": false,
                            "type": "multiple",
                            "displayDatesOutside": false,
                            "selectionDatesMode": "multiple-ranged",
                            "displayMonthsCount": 2,
                            "dateMax": "2050-12-31",
                            "layouts": {
                            "multiple": "<div class=\"relative flex flex-col\"><div class=\"absolute top-2 start-2\"><#CustomArrowPrev /></div><div class=\"absolute top-2 end-2\"><#CustomArrowNext /></div><div class=\"sm:flex\" data-vc=\"grid\"><#Multiple><div class=\"p-3 space-y-0.5 --single-month\" data-vc=\"column\"><div class=\"pb-3\" data-vc=\"header\"><div class=\"flex justify-center items-center gap-x-1\" data-vc-header=\"content\"><#CustomMonth /><span class=\"text-gray-800">/</span><#CustomYear /></div></div><div data-vc=\"wrapper\"><div data-vc=\"content\"><#Week /><#Dates /></div></div></div><#/Multiple></div></div><#CustomTime />"
                            },
                            "mode": "custom-select",
                            "inputModeOptions": {
                            "itemsSeparator": " / "
                            },
                            "templates": {
                            "arrowPrev": "<button data-vc-arrow=\"prev\"><svg class=\"shrink-0 size-4\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m15 18-6-6 6-6\"></path></svg></button>",
                            "arrowNext": "<button data-vc-arrow=\"next\"><svg class=\"shrink-0 size-4\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m9 18 6-6-6-6\"></path></svg></button>"
                            }
                        }'></div>
                        <div className = "border-2 border-gray-300 h-[527px] w-[100%] rounded-[10px] items-center">
                            
                                <div className="flex flex-col">
                                    <div className="flex divide-x mx-auto">
                                    <div className="flex flex-col px-6 pt-5 pb-6 border-b border-gray-100">
                                        <div className="flex items-center justify-between">
                                        <button
                                            className="flex items-center justify-center p-2 rounded-xl hover:bg-gray-50"
                                        >
                                            <svg className="w-6 h-6 text-gray-900 stroke-current" fill="none">
                                            <path
                                                d="M13.25 8.75L9.75 12l3.5 3.25"
                                                stroke-width="1.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                            />
                                            </svg>
                                        </button>
                                        {/* TODO: This is where I would put my month picker */}
                                        <div className="text-sm font-semibold">February</div>
                                        <button
                                            className="flex items-center justify-center p-2 rounded-xl hover:bg-gray-50"
                                        >
                                            <svg className="w-6 h-6 text-gray-900 stroke-current" fill="none">
                                            <path
                                                d="M10.75 8.75l3.5 3.25-3.5 3.25"
                                                stroke-width="1.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                            />
                                            </svg>
                                        </button>
                                        </div>
                                        <div className="grid grid-cols-7 text-xs text-center text-gray-900">
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Mo
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Tu
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            We
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Th
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Fri
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Sa
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Su
                                        </span>

                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            1
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            2
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            3
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            4
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            5
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            6
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            7
                                        </span>

                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">8</span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg bg-gray-50"
                                        >
                                            9
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            10
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            11
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            12
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            13
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            14
                                        </span>

                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            15
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            16
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            17
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-white bg-blue-600 rounded-l-lg"
                                        >
                                            18
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none bg-gray-50"
                                        >
                                            19
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none bg-gray-50"
                                        >
                                            20
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none rounded-tr-lg bg-gray-50"
                                        >
                                            21
                                        </span>

                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none rounded-l-lg bg-gray-50"
                                        >
                                            22
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none bg-gray-50"
                                        >
                                            23
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none bg-gray-50"
                                        >
                                            24
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none bg-gray-50"
                                        >
                                            25
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none bg-gray-50"
                                        >
                                            26
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none bg-gray-50"
                                        >
                                            27
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold text-blue-600 rounded-none rounded-br-lg bg-gray-50"
                                        >
                                            28
                                        </span>

                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            1
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            2
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            3
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            4
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            5
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            6
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            7
                                        </span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col px-6 pt-5 pb-6 border-b border-gray-100">
                                        <div className="flex items-center justify-between">
                                        <button
                                            className="flex items-center justify-center p-2 rounded-xl hover:bg-gray-50"
                                        >
                                            <svg className="w-6 h-6 text-gray-900 stroke-current" fill="none">
                                            <path
                                                d="M13.25 8.75L9.75 12l3.5 3.25"
                                                stroke-width="1.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                            />
                                            </svg>
                                        </button>
                                        {/* TODO: This is where I would put my month picker */}
                                        <div className="text-sm font-semibold">March</div>
                                        <button
                                            className="flex items-center justify-center p-2 rounded-xl hover:bg-gray-50"
                                        >
                                            <svg className="w-6 h-6 text-gray-900 stroke-current" fill="none">
                                            <path
                                                d="M10.75 8.75l3.5 3.25-3.5 3.25"
                                                stroke-width="1.5"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                            />
                                            </svg>
                                        </button>
                                        </div>
                                        <div className="grid grid-cols-7 text-xs text-center text-gray-900">
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Mo
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Tu
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            We
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Th
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Fri
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Sa
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 font-semibold rounded-lg"
                                        >
                                            Su
                                        </span>

                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none rounded-tl-lg bg-gray-50"
                                        >
                                            1
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            2
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            3
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            4
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            5
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            6
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            7
                                        </span>

                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none rounded-bl-lg bg-gray-50"
                                        >
                                            8
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            9
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-blue-600 rounded-none bg-gray-50"
                                        >
                                            10
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-white bg-blue-600 rounded-r-lg"
                                        >
                                            11
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            12
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            13
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            14
                                        </span>

                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            15
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            16
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            17
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            18
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            19
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            20
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            21
                                        </span>

                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            22
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            23
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            24
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            25
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            26
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            27
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            28
                                        </span>

                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            29
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            30
                                        </span>
                                        <span className="flex items-center justify-center w-10 h-10 rounded-lg">
                                            31
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            1
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            2
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            3
                                        </span>
                                        <span
                                            className="flex items-center justify-center w-10 h-10 text-gray-700 rounded-lg"
                                        >
                                            4
                                        </span>
                                        </div>
                                    </div>
                                    </div>
                                    
                                    <div className="flex items-center justify-right px-6 py-4">
                                        <button
                                        className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-600 hover:bg-blue-700"
                                        >
                                        Continue
                                        </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}