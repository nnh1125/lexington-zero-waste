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
            className="flex min-h-screen w-full flex-col gap-8 bg-white px-4 pb-10 pt-10 sm:px-6 md:px-10 lg:px-[100px] lg:pb-[50px] lg:pt-[50px]"
        >
            <h1 className="mb-3 mt-6 font-display text-[32px] font-medium text-black sm:mt-[60px] md:text-[40px]">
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
                            className={`w-full select-none rounded-[20px] border-[2px] bg-white p-[20px] text-black transition-all duration-200
                            ${isBoxSelected(borrow.id) ? 'border-[3px] border-[var(--secondary-1)]' : 'border border-gray-300'}`}
                            style={{ boxShadow: isBoxSelected(borrow.id) ? '4px 4px 0 0 var(--secondary-1)' : '0 0 4px 0 #CCCECF' }}
                        >  
                            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">  
                                <div>
                                    <p className="text-sm text-gray font-sans mb-1">Pick up after 12pm</p>
                                    <div className="flex flex-row items-center gap-2">
                                        <p className="text-xl font-Rokkit sm:text-2xl">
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
                                    <p className="text-xl font-sans sm:text-2xl">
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
                                            <h3 className="w-fit pb-2 font-sans text-[18px] underline sm:text-[23px]">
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

            <div className="mt-8 flex justify-stretch sm:justify-end">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleContinue();
                    }}
                    disabled={!hasSelectedBox}

                    className={`w-full max-w-[450px] rounded-[50px] border-[3px] p-[15px] text-xl transition-colors sm:text-2xl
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
