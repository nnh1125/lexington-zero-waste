"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import plates from "./plates.png"



export default function Page() {
    const [selectedBox, setSelectedBox] = useState<number | null>(null);

    const selectBox = (boxNumber: number) => {
        setSelectedBox(selectedBox === boxNumber ? null : boxNumber);
    };
    const isBoxSelected = (boxNumber: number) => selectedBox === boxNumber;
    const hasSelectedBox = selectedBox !== null;

    return (
        <main 
            className="min-h-screen min-w-screen p-8 bg-white flex flex-col pt-[50px] px-[100px] pb-[50px] gap-[30px]"
            onClick={() => setSelectedBox(null)}
        >
            <h1 className="mb-3 mt-[60px] text-[40px] font-display text-black font-Rokkit font-medium ">What are you returning?</h1>
            {/* Boxes */}
                {/* Box1 */}
                <div 
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent the click event from bubbling up to the parent
                        selectBox(1)
                    }}
                    className={`w-full text-black bg-white rounded-[20px] p-[20px] border-[2px] cursor-pointer transition-all duration-200 select-none
                    ${isBoxSelected(1) ? 'border-[3px] border-[var(--secondary-1)]' : 'border border-gray-300'}`}
                    style={{ boxShadow: isBoxSelected(1) ? '4px 4px 0 0 var(--secondary-1)' : '0 0 4px 0 #CCCECF' }}
                >  
                    <div className="grid grid-cols-2 gap-4 mb-6">  
                        <div>
                        <p className="text-sm text-gray font-sans mb-1">Pick up after 12pm</p>
                        <p className="text-2xl font-Rokkit">October 4, 2025</p>
                        </div>   
                        <div>
                        <p className="text-sm text-gray font-sans mb-1">Pick up after 12pm</p>
                        <p className="text-2xl font-Rokkit ">October 11, 2025</p>
                        </div>   
                    </div>

                    {/* Items List */}
                    <div className="flex flex-col-reverse space-y-reverse space-y-4 pb-5 pt-5 border-t">
                        <div className="flex items-center gap-4">
                            <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                            <div>
                                <h3 className="font-sans underline text-[23px] pb-2 w-fit">Ceramic Plates x10</h3>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                            <div>
                                <h3 className="font-sans underline text-[23px] pb-2 w-fit">Ceramic Plates x10</h3>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                            <div>
                                <h3 className="font-sans underline text-[23px] pb-2 w-fit">Ceramic Plates x10</h3>
                            </div>
                        </div>
                    </div>
                </div> 
                
                {/* Box2 */}
                <div 
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent the click event from bubbling up to the parent
                        selectBox(2)
                    }}
                    className={`overflow-x-auto text-black bg-white rounded-lg p-6 mb-8 cursor-pointer transition-colors
                    ${isBoxSelected(2) ? 'border-[3px] border-[var(--secondary-1)]' : 'border border-gray-300'}`}
                    style={{ boxShadow: isBoxSelected(2) ? '4px 4px 0 0 var(--secondary-1)' : '0 0 4px 0 #CCCECF' }}
                >  
                        <div className="grid grid-cols-2 gap-4 mb-6">  
                            <div>
                            <p className="text-sm text-gray font-sans mb-1">Pick up after 12pm</p>
                            <p className="text-2xl font-Rokkit">October 4, 2025</p>
                            </div>   
                            <div>
                            <p className="text-sm text-gray font-sans mb-1">Pick up after 12pm</p>
                            <p className="text-2xl font-Rokkit">October 11, 2025</p>
                            </div>   
                        </div>

                        {/* Items List */}
                        <div className="flex flex-col-reverse space-y-reverse space-y-4 pb-5 pt-5 border-t min-h-full justify-end">
                            <div className="flex items-center gap-4">
                                <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                                <div>
                                    <h3 className="font-sans underline text-[23px] pb-2 w-fit">Ceramic Plates x10</h3>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                                <div>
                                    <h3 className="font-sans underline text-[23px] pb-2 w-fit">Ceramic Plates x10</h3>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                                <div>
                                    <h3 className="font-sans underline text-[23px] pb-2 w-fit">Ceramic Plates x10</h3>
                                </div>
                            </div>
                        </div>
                </div> 
            <div className="flex justify-end gap-10 mt-8 font-rokkitt font-medium text-2xl">
                <button
                    onClick={(e) => e.stopPropagation()}
                    className={`items-center gap-2 rounded-[50px] border-[3px] max-w-[450px] w-full p-[15px] border-[#4C4F51] cursor-pointer transition-colors
                    ${hasSelectedBox ? 'bg-accent-1 border-primary text-primary' : 'bg-ink-200 border-ink-500 text-ink-500'}`}
                    style={{
                        boxShadow: hasSelectedBox 
                            ? '4px 4px 0 0 var(--primary)' // Button when active
                            : '4px 4px 0 0 var(--ink-500)' // Button when inactive
                    }}>
                    Continue 
                </button>
            </div>

        </main>
    );
}