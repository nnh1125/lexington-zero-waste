'use client'

import { useUser } from "@clerk/nextjs";
import { useEffect, useState, useRef } from "react";
import { ChevronDown } from "lucide-react";
import bg from '../../../../(public)/home_bg.png';
import { useRouter } from "next/navigation";
import { useMediaQuery } from "react-responsive";

const DURATION_OPTIONS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];

export default function UserHome() {
    const { user, isLoaded } = useUser();
    const [syncComplete, setSyncComplete] = useState(false);
    const [duration, setDuration] = useState(5);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const isMobile = useMediaQuery({ query: '(max-width: 1050px)' });
    const stackDates = useMediaQuery({ query: '(max-width: 475px)' });

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        }
        if (dropdownOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [dropdownOpen]);
    
    const [pickupDate, setPickupDate] = useState('');

    function getTodayString() {
        return new Date().toISOString().split('T')[0];
    }
    
    function getReturnDate() {
        if (!pickupDate) return '';
        // Parse as local date to avoid timezone shifts (date-only strings are UTC midnight)
        const [y, m, d] = pickupDate.split('-').map(Number);
        const returnDate = new Date(y, m - 1, d + duration);
        const ry = returnDate.getFullYear();
        const rm = String(returnDate.getMonth() + 1).padStart(2, '0');
        const rd = String(returnDate.getDate()).padStart(2, '0');
        return `${rm}/${rd}/${ry}`;
    }

    function getEndDateParam() {
        if (!pickupDate) return '';
        const [y, m, d] = pickupDate.split('-').map(Number);
        const returnDate = new Date(y, m - 1, d + duration);
        const ry = returnDate.getFullYear();
        const rm = String(returnDate.getMonth() + 1).padStart(2, '0');
        const rd = String(returnDate.getDate()).padStart(2, '0');
        return `${ry}-${rm}-${rd}`;
    }

    const handleSearchDetails = () => {
        console.log(pickupDate);
        console.log(getEndDateParam());
        router.push(`/user/borrow/search?start=${pickupDate}&end=${getEndDateParam()}`);
    };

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
                    className="flex flex-col justify-around gap-[20px] min-h-screen bg-neutral-light text-primary bg-cover items-center"
                    style={{ backgroundImage: `url(${bg.src})` }}>
                    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[80%]"
                        style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}>
                        <div className="flex flex-col justify-around px-[10%] items-center gap-4 w-[100%] m-0 p-0">
                            <div className="w-[100%]">
                                <h2 className="text-h1 text-primary">Select Dates</h2>
                            </div>
                            <hr className="border-t border-gray-300 w-[100%] h-px bg-gray-300 mb-5 mx-auto" />
                            <div className = "flex flex-col justify-between w-[100%]">
                                <div className = "text-help w-[50%] mb-4">
                                    <div className = "grid w-[257px] max-w-[100%]">
                                        <p className="text-help w-[50%] mb-2">Duration</p>
                                        <div className={"flex flex-row gap-2 items-center"}>
                                            <div className="relative" ref={dropdownRef}>
                                                <button
                                                    type="button"
                                                    onClick={() => setDropdownOpen((o) => !o)}
                                                    className="text-sub text-primary border-2 border-gray-300 h-[50px] min-w-[80px] pl-3 pr-10 rounded-[10px] bg-white cursor-pointer flex items-center justify-between w-full text-left"
                                                >
                                                    {duration}
                                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-800 pointer-events-none stroke-[2.5]" />
                                                </button>
                                                {dropdownOpen && (
                                                    <div className="absolute top-full left-0 mt-1 min-w-[80px] max-h-[300px] overflow-y-auto bg-white border-2 border-gray-300 rounded-[10px] shadow-lg z-50">
                                                        {DURATION_OPTIONS.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                onClick={() => {
                                                                    setDuration(opt);
                                                                    setDropdownOpen(false);
                                                                }}
                                                                className="text-sub text-primary w-full py-2.5 px-3 text-left hover:bg-gray-50 transition-colors border-0 border-b-0"
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            <span className="text-sub">days</span>
                                        </div>
                                    </div>
                                </div>

                                <div className = { isMobile ? "flex flex-col justify-between w-[100%]" : "flex flex-row justify-between w-[100%]"}>
                                    
                                    <div className = {"flex flex-col w-[100%]"}>
                                        <p className="text-help mb-2">Pick Up</p>
                                        <div className = {stackDates ? "flex flex-col items-start w-[100%] max-w-[450px] min-w-[250px] items-end" : "flex flex-row justify-between w-[100%] max-w-[450px] min-w-[250px] items-end"}>
                                            <input type="date" min={getTodayString()} onChange={(e) => setPickupDate(e.target.value)} className = "text-sub border-2 border-gray-300 h-[100%] w-[50%] rounded-[10px] uppercase"></input>
                                            <p className="text-sub w-[45%] pb-2.5">after 12pm</p>
                                        </div>    
                                    </div>
                                    
                                    <div className = "flex flex-col w-[100%]">
                                        <p className="text-help mb-2">Return</p>
                                        <div className ={stackDates ? "flex flex-col gap-[10px] items-start w-[100%] items-end" : "flex flex-row gap-[10px] justify-between w-[100%] items-end"}>
                                            <div id="returnDate" className = "text-sub h-[100%] w-[50%] rounded-[10px]">{getReturnDate() || 'MM/DD/YYYY'}</div>
                                            <p className="text-sub w-[100%] pb-2.5">before 12pm</p>
                                        </div>    
                                    </div>
                                </div>
                            </div>
                            
                            <div className= {isMobile ? "flex flex-col w-[100%] items-center" : "flex flex-col w-[100%] items-end"}>
                                {(pickupDate != '') ? (
                                    <button
                                    onClick={handleSearchDetails}
                                    className="flex py-4 px-4 w-[50%] min-w-[200px] h-[69px] justify-center rounded-full border-2 border-primary text-btn text-primary bg-[var(--accent-1)] hover:bg-[var(--secondary-1)] hover:text-white"
                                    style={{
                                        boxShadow: "5px 5px 0 var(--neutral-dark)" 
                                    }}
                                    >
                                
                                Continue
                                </button>) : (<button
                                className="flex py-4 px-4 w-[50%] min-w-[200px] h-[69px] justify-center rounded-full border-2 border-primary text-btn text-primary bg-[#E5E6E7]"
                                style={{
                                    boxShadow: "5px 5px 0 var(--neutral-dark)" 
                                }}
                                >
                                Continue
                                </button>)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
