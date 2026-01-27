"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ceramicplates from "./ceramic_plates.png"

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
                        <div className="flex flex-col w-[55vw] gap-[5vh] opacity-100">
                            <div className="flex flex-col p-[1vh] items-start gap-[5vh] self-stretch w-[48vw]">
                                <img 
                                    className="w-[45vw] h-auto object-cover border border-gray-300 rounded-lg shadow-[0_0_4px_0_#CCCECF] font-sans text-sub" 
                                    src={ceramicplates.src}
                                />
                                <p className="text-[18px] font-normal leading-normal">
                                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.  Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                                </p>
                                <div className="flex flex-row py-[1vh] justify-between gap-[1vw] self-stretch">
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
                        </div>
                        {/* right panel */}
                        <div className="flex flex-col w-[35vw] gap-[3vh] opacity-100">
                             {/* upper section */}
                            <div className="flex flex-col p-[5%] items-start gap-[2vh] self-stretch border border-gray-300 rounded-lg shadow-[0_0_4px_0_#CCCECF] font-sans text-sub">
                                <div className="flex flex-row items-center gap-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="none">
                                        <path d="M12.6437 27.2638C13.4012 27.8888 14.1912 28.46 15 29.0175C15.8105 28.4674 16.5967 27.8823 17.3563 27.2638C18.6225 26.224 19.8142 25.0967 20.9225 23.89C23.4775 21.0962 26.25 17.0463 26.25 12.5C26.25 11.0226 25.959 9.55972 25.3936 8.19481C24.8283 6.8299 23.9996 5.58971 22.955 4.54505C21.9103 3.50039 20.6701 2.67172 19.3052 2.10636C17.9403 1.54099 16.4774 1.25 15 1.25C13.5226 1.25 12.0597 1.54099 10.6948 2.10636C9.3299 2.67172 8.08971 3.50039 7.04505 4.54505C6.00039 5.58971 5.17172 6.8299 4.60636 8.19481C4.04099 9.55972 3.75 11.0226 3.75 12.5C3.75 17.0463 6.5225 21.095 9.0775 23.89C10.1858 25.0971 11.3775 26.2236 12.6437 27.2638ZM15 16.5625C13.9226 16.5625 12.8892 16.1345 12.1274 15.3726C11.3655 14.6108 10.9375 13.5774 10.9375 12.5C10.9375 11.4226 11.3655 10.3892 12.1274 9.62738C12.8892 8.86551 13.9226 8.4375 15 8.4375C16.0774 8.4375 17.1108 8.86551 17.8726 9.62738C18.6345 10.3892 19.0625 11.4226 19.0625 12.5C19.0625 13.5774 18.6345 14.6108 17.8726 15.3726C17.1108 16.1345 16.0774 16.5625 15 16.5625Z" fill="#666A6C"/>
                                    </svg>
                                    <p>Pick up from Lexington, MA</p>
                                </div>
                                <div className="flex flex-row items-center gap-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" fill="none">
                                        <path fillRule="evenodd" clipRule="evenodd" d="M15 2.5C8.09625 2.5 2.5 8.09625 2.5 15C2.5 21.9037 8.09625 27.5 15 27.5C21.9037 27.5 27.5 21.9037 27.5 15C27.5 8.09625 21.9037 2.5 15 2.5ZM15 8.75C15.3315 8.75 15.6495 8.8817 15.8839 9.11612C16.1183 9.35054 16.25 9.66848 16.25 10V16.25C16.25 16.5815 16.1183 16.8995 15.8839 17.1339C15.6495 17.3683 15.3315 17.5 15 17.5C14.6685 17.5 14.3505 17.3683 14.1161 17.1339C13.8817 16.8995 13.75 16.5815 13.75 16.25V10C13.75 9.66848 13.8817 9.35054 14.1161 9.11612C14.3505 8.8817 14.6685 8.75 15 8.75ZM16.25 20C16.25 19.6685 16.1183 19.3505 15.8839 19.1161C15.6495 18.8817 15.3315 18.75 15 18.75C14.6685 18.75 14.3505 18.8817 14.1161 19.1161C13.8817 19.3505 13.75 19.6685 13.75 20C13.75 20.3315 13.8817 20.6495 14.1161 20.8839C14.3505 21.1183 14.6685 21.25 15 21.25C15.3315 21.25 15.6495 21.1183 15.8839 20.8839C16.1183 20.6495 16.25 20.3315 16.25 20Z" fill="#666A6C"/>
                                    </svg>
                                    Available in units of 10 
                                </div>
                                <div className="flex flex-col font-sans w-[100%] gap-1 text-base">
                                    <p>Item Type</p>
                                    <div className="flex items-center border-2 border-[#CCCECF] rounded-md px-2 py-2 h-[5vh] w-[100%] justify-between">
                                        <select 
                                            className="appearance-none w-full"
                                        >
                                            <option value="">Select type</option>
                                            <option value="Glassware">Glassware</option>
                                            <option value="Dishware">Dishware</option>
                                            <option value="Silverware">Silverware</option>
                                            <option value="Tablecloths">Tablecloths</option>
                                            <option value="Pitchers/Dispensers">Pitchers/Dispensers</option>
                                            <option value="Plastic Foodware">Plastic Foodware</option>
                                            <option value="Other">Other</option>
                                        </select>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                            <path d="M19 9L12 16L5 9" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </div>
                                    <button 
                                        className="flex font-display text-btn items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[2vh] mr-[0.5vw] disabled:opacity-50 mt-[2vh]"
                                    >
                                        Add to Borrow
                                    </button>
                                </div>
                            </div>
                            {/* lower section */}
                            <div className="flex flex-col w-[35vw] gap-0 font-display">
                                <div className="flex flex-row justify-between items-center ">
                                    <h1 className="font-sans text-sub w-[10vw]">Plates</h1>
                                    <p className="font-sans text-[1rem] underline">View All</p>
                                </div>
                                <div className="flex flex-row items-center justify-between">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M15 19L8 12L15 5" stroke="#2C3538" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                    <div className="flex flex-col items-center w-[30%] gap-2 p-2">
                                        <img className="h-auto border border-gray-300 rounded-md shadow-[0_0_4px_0_#CCCECF] font-sans text-sub" src={ceramicplates.src}/>
                                        <p>10" Plastic Plates</p>
                                    </div>
                                    <div className="flex flex-col items-center w-[30%] gap-2 p-2">
                                        <img className="h-auto border border-gray-300 rounded-md shadow-[0_0_4px_0_#CCCECF] font-sans text-sub" src={ceramicplates.src}/>
                                        <p>10" Plastic Plates</p>
                                    </div>
                                    <div className="flex flex-col items-center w-[30%] gap-2 p-2">
                                        <img className="h-auto border border-gray-300 rounded-md shadow-[0_0_4px_0_#CCCECF] font-sans text-sub" src={ceramicplates.src}/>
                                        <p>10" Plastic Plates</p>
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M9 19L16 12L9 5" stroke="#2C3538" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

}