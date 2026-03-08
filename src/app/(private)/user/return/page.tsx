"use client";

import { useEffect, useState } from "react";

type DishwareImage = {
    name: string;
    primaryImageUrl?: string | null;
    imageUrls?: string[];
};

type BorrowItemWithDishware = {
    id: string;
    qtyRequested: number;
    dishware?: DishwareImage;
};

type BorrowWithItems = {
    id: string;
    items?: BorrowItemWithDishware[];
    pickupAt: string;
    returnDueAt: string;
    status?: string;
};
import { useRouter } from "next/navigation";
import plates from "./plates.png";
import checkIcon from "@/assets/check.svg";

export default function Page() {
    const [selectedBorrowId, setSelectedBorrowId] = useState<string | null>(null);
    const [borrows, setBorrows] = useState<BorrowWithItems[]>([]);
    const router = useRouter();

    //const TEST_USER_ID = "your-test-user-id-here"; 
    const selectBox = (borrowId: string) => {
        setSelectedBorrowId(
            selectedBorrowId === borrowId ? null : borrowId
        );
    };

    const isBoxSelected = (borrowId: string) => selectedBorrowId === borrowId;
    const hasSelectedBox = selectedBorrowId !== null;


    useEffect(() => {
        async function fetchBorrows() {
            const res = await fetch("/api/borrows?returnOnly=true");
            const data = await res.json();
            setBorrows(Array.isArray(data.borrows) ? data.borrows : []);
        } 
        fetchBorrows();
    }, []);

    const handleContinue = () => {
        if (!hasSelectedBox) return; 
        router.push(`/user/return/confirm/${selectedBorrowId}`);
;
    };
 
    return (
        <main 
            className="min-h-screen min-w-screen p-8 bg-white flex flex-col pt-[50px] px-[100px] pb-[50px] gap-[30px]"
        >
            <h1 className="mb-3 mt-[60px] text-[40px] font-display text-black font-Rokkit font-medium">
                What are you returning?
            </h1>

            {borrows.length === 0 ? (
                <p className="text-center text-black">No active borrows found</p>
            ) : (
                <>
                    {/* Dynamically render borrows */}
                    {borrows.map((borrow) => (
                        <div 
                            key={borrow.id}
                            onClick={(e) => {
                                e.stopPropagation();
                                selectBox(borrow.id);
                            }}
                            className={`w-full text-black bg-white rounded-[20px] p-[20px] border-[2px] cursor-pointer transition-all duration-200 select-none
                            ${isBoxSelected(borrow.id) ? 'border-[3px] border-[var(--secondary-1)]' : 'border border-gray-300'}`}
                            style={{ boxShadow: isBoxSelected(borrow.id) ? '4px 4px 0 0 var(--secondary-1)' : '0 0 4px 0 #CCCECF' }}
                        >  
                            <div className="grid grid-cols-2 gap-4 mb-6">  
                                <div>
                                    <p className="text-sm text-gray font-sans mb-1">Pick up after 12pm</p>
                                    <div className="flex flex-row items-center gap-2">
                                        <p className="text-2xl font-Rokkit">
                                            {new Date(borrow.pickupAt).toLocaleDateString('en-US', { 
                                                month: 'long', 
                                                day: 'numeric', 
                                                year: 'numeric' 
                                            })}
                                        </p>
                                        {borrow.status === "active" && <img src={checkIcon.src} alt="" className="w-6 h-6" />}
                                    </div>
                                </div>   
                                <div>
                                    <p className="text-sm text-gray font-sans mb-1">Return before 12pm</p>
                                    <p className="text-2xl font-sans">
                                        {new Date(borrow.returnDueAt).toLocaleDateString('en-US', { 
                                            month: 'long', 
                                            day: 'numeric', 
                                            year: 'numeric' 
                                        })}
                                    </p>
                                </div>   
                            </div>

                            {/* Items List */}
                            <div className="flex flex-col-reverse space-y-reverse space-y-4 pb-5 pt-5 border-t">
                                {borrow.items?.map((item: BorrowItemWithDishware) => (
                                    <div key={item.id} className="flex items-center gap-4">
                                        <img 
                                            src={item.dishware?.primaryImageUrl || item.dishware?.imageUrls?.[0] || plates.src} 
                                            alt={item.dishware?.name || 'Item'} 
                                            className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" 
                                            style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} 
                                        />
                                        <div>
                                            <h3 className="font-sans underline text-[23px] pb-2 w-fit">
                                                {item.dishware?.name || 'Item'} x {item.qtyRequested}
                                            </h3>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </>
            )}

            <div className="flex justify-end gap-10 mt-8 font-rokkitt font-medium text-2xl">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleContinue();
                    }}
                    disabled={!hasSelectedBox}

                    className={`items-center gap-2 rounded-[50px] border-[3px] max-w-[450px] w-full p-[15px] cursor-pointer transition-colors
                    ${hasSelectedBox 
                        ? 'bg-accent-1 border-primary text-primary' 
                        : 'bg-ink-200 border-ink-500 text-ink-500 opacity-50 cursor-not-allowed'
                    }`}
                    style={{
                        boxShadow: hasSelectedBox
                            ? '4px 4px 0 0 var(--primary)' 
                            : '4px 4px 0 0 var(--ink-500)'
                    }}>
                    Continue
                </button>
            </div>
        </main>
    );
}