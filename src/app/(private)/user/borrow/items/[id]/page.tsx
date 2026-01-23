"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function BorrowedItemPage() {
    return (
        <div className="bg-white min-h-screen min-w-screen text-black flex flex-col">
            {/* header */}
            <div className ="flex flex-row bg-secondary">
                {/* first level */}
                <div className = "flex flex-col">
                        <p className="text-white font-lexend">Borrowing</p>
                        <div className="flex flex-row">
                            <p>October 4-11, 2025</p>
                            <p>change dates</p>
                        </div>
                </div>
                <div className="flex flex-row">

                </div>

            </div>
            {/* body */}
            <div className="font-sans flex flex-col px-[5vw] py-[4vh] p-8">
                <div className="flex flex-row items-center gap-4 justify-items-start mb-2">
                    {/* Level 1 */}
                    <button 
                        className="font-lexend text-[15px] hover:underline cursor-pointer"
                    >
                        Inventory
                    </button>
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none">
                        <path d="M1 12.0833L6.54167 6.54167L1 1" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {/* Level 2 */}
                    <button 
                        className="font-lexend text-[15px] hover:underline cursor-pointer"
                    >
                        Items
                    </button>
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none">
                        <path d="M1 12.0833L6.54167 6.54167L1 1" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {/* Level 3 */}
                    <button className="font-lexend text-[15px]">Items Name</button>
                </div>

                <div className="flex flex-col justify-between max-w-[90vw] opacity-100 mt-[1vh] mb-[3vh]">
                    <h1 className="font-display w-[55vw] h-[5vh] opacity-100 text-h1 text-blacks mr-4 min-w-100 mt-[1vh]">Ceramic Plates</h1>
                    <div className="flex flex-row justify-between max-w-[90vw] opacity-100 mt-[1vh] mb-[3vh]">
                        {/* left panel */}
                        <div className="flex flex-col w-[55vw] gap-[3vh] opacity-100">
                            <div className="flex flex-col p-[1vh] items-start gap-[1vh] self-stretch">
                                <img 
                                    className="w-[27vw] h-[36vh] object-cover" 
                                />
                                <p className="text-[18px] font-normal leading-normal">
                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                                </p>
                            </div>
                            <div className="flex flex-row w-[55vw] py-[1vh] justify-between">
                                <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                    <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Item Type</p>
                                    <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">items category</p>
                                </div>
                                <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                    <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Available</p>
                                    <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">items quantity</p>
                                </div>
                                <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                    <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Total Quantity</p>
                                    <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">items quantity</p>
                                </div>
                                <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                    <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Material</p>
                                    <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">items material</p>
                                </div>
                                <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                    <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Size</p>
                                    <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">item size</p>
                                </div>
                                <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                    <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Location</p>
                                    <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">item location</p>
                                </div>
                            </div>
                        </div>
                        {/* right panel */}
                        <div className="flex flex-col w-[35vw] gap-[3vh] opacity-100">
                            <div className="flex flex-col p-[1vh] items-start gap-[1vh] self-stretch">
                                <button className="font-lexend text-[15px]">Borrow Item</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

}