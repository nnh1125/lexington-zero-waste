'use client'

import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import bg from '../../../../(public)/home_bg.png';
import { useRouter } from "next/navigation";

export default function UserHome() {
    const { user, isLoaded } = useUser();
    const [syncComplete, setSyncComplete] = useState(false);
    const [duration, setDuration] = useState(1);
    const [show, setShow] = useState(false);
    const router = useRouter();

        function incrementDuration() {
        setDuration((prev) => {
            const next = prev + 1;
            setShow(next > 1);
            return next;
        });
        }
        function decrementDuration() {
        setDuration((prev) => {
            if (prev > 1) {
                const next = prev - 1;
                setShow(next > 1);
                return next;
            }
            setShow(false);
            return prev;
        });
        }
    
    const [pickupDate, setPickupDate] = useState('');

    function getTodayString() {
        return new Date().toISOString().split('T')[0];
    }
    
    function getReturnDate() {
        if (!pickupDate) return '';
        const pickup = new Date(pickupDate);
        pickup.setDate(pickup.getDate() + duration * 7);
        const [year, month, day] = pickup.toISOString().split('T')[0].split('-');
        return `${month}/${day}/${year}`
    }

    function getEndDateParam() {
        if (!pickupDate) return '';
        const pickup = new Date(pickupDate);
        pickup.setDate(pickup.getDate() + duration * 7);
        return pickup.toISOString().split('T')[0];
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
                    className="flex flex-col justify-around gap-[20px] min-h-screen bg-neutral-light text-primary bg-cover items-center"
                    style={{ backgroundImage: `url(${bg.src})` }}>
                    <div className="bg-white rounded-2xl shadow-xl p-10 flex flex-col items-center w-[1228px]"
                        style={{ boxShadow: "0px 0px 4px 0px rgba(0,0,0,0.25)" }}>
                        <div className="flex flex-col justify-around px-[10%] items-center gap-4 w-[100%] m-0 p-0">
                            <div className="w-[100%]">
                                <h2 className="text-h1 text-primary">Select Dates</h2>
                            </div>
                            <hr className="border-t border-gray-300 w-[100%] h-px bg-gray-300 mb-5 mx-auto" />
                            <div className = "flex flex-col justify-between w-[100%]">
                                <div className = "text-help w-[50%] mb-4">
                                    <div className = "grid w-[257px] max-w-[100%]">
                                        <p className="text-help w-[50%] mb-2">Duration (weeks)</p>
                                        <div className="justify-center text-sub flex flex-row gap-[10px] justify-center items-center border-2 border-gray-300 h-[50px] w-[101px] rounded-[10px]">
                                            {show ? (<button id="decrement-duration" className="flex justify-center items-center text-sub h-[24px] w-[24px]" onClick={decrementDuration}>-</button>)
                                            : (<button id="decrement-duration" className="flex justify-center items-center text-gray-400 text-sub h-[24px] w-[24px]" onClick={decrementDuration}>-</button>)}
                                            
                                            {duration}
                                            <button className="flex justify-center items-center text-sub h-[24px] w-[24px]" onClick={incrementDuration}>+</button>
                                            
                                        </div>
                                        
                                    </div>
                                </div>

                                <div className ="flex flex-row justify-between w-[100%]">
                                    
                                    <div className = "grid w-[50%]">
                                        <p className="text-help mb-2">Pick Up</p>
                                        <div className ="flex flex-row justify-between w-[100%] items-end">
                                            <input type="date" min={getTodayString()} onChange={(e) => setPickupDate(e.target.value)} className = "text-sub border-2 border-gray-300 h-[100%] w-[50%] rounded-[10px]"></input>
                                            <p className="text-sub w-[45%] pb-2.5">after 12pm</p>
                                        </div>    
                                    </div>
                                    
                                    <div className = "grid w-[50%]">
                                        <p className="text-help mb-2">Return</p>
                                        <div className ="flex flex-row justify-between w-[100%] items-end">
                                            <div id="returnDate" className = "text-sub h-[100%] w-[50%] rounded-[10px]">{getReturnDate()}</div>
                                            <p className="text-sub w-[100%] pb-2.5">before 12pm</p>
                                        </div>    
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex flex-col w-[100%] items-end">
                                {(pickupDate != '') ? (
                                    <button
                                    onClick={handleSearchDetails}
                                    className="flex py-4 px-4 w-[50%] h-[69px] justify-center rounded-full border-2 border-primary text-btn text-primary bg-[var(--accent-1)] hover:bg-[var(--secondary-1)] hover:text-white"
                                    style={{
                                        boxShadow: "5px 5px 0 var(--neutral-dark)" 
                                    }}
                                    >
                                
                                Continue
                                </button>) : (<button
                                className="flex py-4 px-4 w-[50%] h-[69px] justify-center rounded-full border-2 border-primary text-btn text-primary bg-[#E5E6E7]"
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

