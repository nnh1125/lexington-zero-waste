"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import bg from "../../../page_background.png";
import plates from "../plates.png"

export default function Page() {
    
    return (
        <main className="min-h-screen min-w-screen items-center justify-center p-8 text-black flex flex-col px-[6vw] py-[4vh]]" 
            style={{ backgroundImage: `url(${bg.src})`,
            backgroundSize: 'auto 110%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
        }} >
            <div className="bg-white rounded-3xl shadow-lg max-w-6xl w-full p-12 " >
                <h1 className="text-3xl text-secondary font-display "> Confirm Return</h1>
                <p className="text-black mb-8 font-medium"> Please complete this form after 
                    you have returned your items in person.  </p>
                {/* Items List */}
                <div className="space-y-4 mb-8 pb-5 pt-5 border-t border-b">
                    <div className="flex items-center gap-4">
                        <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                        <div>
                            <h3 className="font-medium">Ceramic Plates x10</h3>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                        <div>
                            <h3 className="font-medium">Ceramic Plates x10</h3>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <img src={plates.src} alt="Plates" className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5" style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }} />
                        <div>
                            <h3 className="font-medium">Ceramic Plates x10</h3>
                        </div>
                    </div>
                </div>
                {/* Question 1 */}
                <div className="mb-8"> 
                    <label className="text-lg font-bold mb-4 block"> Are any items missing or damaged? 
                        <span className="text-red-500">*</span></label>
                    <div className="flex space-x-4">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="missingDamaged1"
                                value="yes"
                                className="w-5 h-5"
                            />
                            <span className="text-black">Yes</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="missingDamaged1"
                                value="no"
                                className="w-5 h-5 text-secondary border-gray focus:ring-secondary"
                            />
                            <span className="text-black">No</span>
                        </label>
                    </div>  
                </div>   
                {/* Question 2 */}
                <div className="mb-10"> 
                    <label className="text-lg font-bold mb-4 block"> Have you thoroughly cleaned all items and are they ready for their next use?
                        <span className="text-red-500">*</span></label>
                    <div className="flex space-x-4">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="missingDamaged2"
                                value="yes"
                                className="w-5 h-5 text-secondary border-gray-300 focus:ring-secondary"
                            />
                            <span className="text-black">Yes</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                name="missingDamaged2"
                                value="yes"
                                className="w-5 h-5 text-secondary border-gray-300 focus:ring-secondary"
                            />
                            <span className="text-black">No</span>
                        </label>
                    </div>  
                </div>   
                {/* Buttons */}
                <div className="flex justify-end gap-10 mt-8 text-2xl">
                    <button
                    className=" bg-white items-center gap-2 font-display 
                    text-primary rounded-[50px] border-[2px] border-[3px] max-w-[250px] w-full p-[15px] border-secondary shadow-[4px_4px_0_0_#2C3538] cursor-pointer transition-colors">
                        Back
                    </button>
                    <button 
                    className=" bg-accent items-center gap-2 font-display font-
                    text-primary rounded-[50px] border-[2px] border-[3px]  max-w-[250px] w-full border-secondary shadow-[4px_4px_0_0_#2C3538] cursor-pointer transition-colors">
                        Confirm
                </button>
                </div> 
            </div>
        </main>
    );
}