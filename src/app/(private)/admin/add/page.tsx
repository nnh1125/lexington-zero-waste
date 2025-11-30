"use client";

import { useEffect, useRef } from "react";
import React, { useState } from 'react';
import sampleImage from "./ceramic_plates 1.png";

interface DishForm {
  name: string;
  description: string;
  qtyTotal: number;
  category: string;
  material: string;
  location: string;
  size: number;
}

export default function AddItemPage() {
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const handler = async (event: SubmitEvent) => {
      event.preventDefault();

      const fd = new FormData(form);
      const data: DishForm = {
        name: fd.get("item-name-input") as string,
        description: fd.get("description-input") as string,
        qtyTotal: Number(fd.get("quantity-input")),
        category: fd.get("type-input") as string,
        material: fd.get("material-input") as string,
        location: fd.get("location-input") as string,
        size: Number(fd.get("size-input"))
      }

      try {
        console.log('Sending data:', data);
        const response = await fetch('/api/dishware', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data), // Send form data as JSON
        });

        if (response.ok) {
          const data = await response.json();
          console.log("Success: ", data);
        } else {
          const errorData = await response.json();
          console.log("Server response: ", errorData);
        }

      } catch (err) {
        console.error('Network error:', err);
      }
    };

    form.addEventListener("submit", handler);
    return () => form.removeEventListener("submit", handler);
  }, []);


    const [tags, setTags] = useState<string[]>([]);
    const [showInput, setShowInput] = useState(false);
    const [inputValue, setInputValue] = useState("");

    const addTag = () => {
        if (inputValue.trim() !== "" && !tags.includes(inputValue.trim())) {
            setTags([...tags, inputValue.trim()]);
            setInputValue("");
        }
    };

    const removeTag = (tagToRemove: string) => {
        setTags(tags.filter(tag => tag !== tagToRemove));
    };
    

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            setShowInput(false);
            addTag();
        }
    };

    return (
        <div className="bg-white min-h-screen min-w-screen p-8 text-black flex flex-col px-[5vw] py-[4vh]">
            {/* upper portion */}
            <div className="font-sans flex flex-col">
                <form ref={formRef} action="src/app/api/dishware" method="POST" id="add-item-form">
                <div className="font-display flex flex-row justify-between items-center">
                    <div className="flex flex-row justify-between items-center mb-4 content-center"> 
                        <h2 className="text-sub text-blacks mr-4 mt-[1vh]">Add Item</h2>
                        {/* <button className="flex items-center gap-2 justify-center text-center text-[1rem] text-[#CC3D30] rounded-[50px] border-[2px] border-[#CC3D30] shadow-[2px_2px_0_0_#CC3D30] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]">Delete Item</button> */}
                    </div>
                    <div className="flex flex-row justify-between items-center mb-4">
                        <button className="flex items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent-orange border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]">Cancel</button>
                        <button type="submit" className="flex items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]">Save Changes</button>
                    </div>
                </div>
                <hr className="my-4 border-gray-300 mt-[-2] h-2" />
                
                    <div className="flex flex-row">
                        <div className="w-[65%] flex flex-col gap-4 pr-8">
                            <div>
                                <p>Item Name</p>
                                <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[6vh] mb-[-8] w-[100%]" type="text" placeholder="Add item name" id="item-name-input" name="item-name-input"/>
                            </div>
                            <div>
                                <p>Description</p>
                                <textarea name="description-input" className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[18vh] w-[100%]" placeholder="Add description" id="description-input"/>
                            </div>
                            <div className="flex flex-row gap-[40px]">
                                <div>
                                    <p>Item Type</p>
                                    <div className="flex items-center border-2 border-[#CCCECF] rounded-md px-2 py-2 h-[5vh] w-[10vw] justify-between">
                                        <select name="type-input" className="appearance-none w-full" id="item-type">
                                            <option>Select</option>
                                            <option>Dish</option>
                                        </select>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                            <path d="M19 9L12 16L5 9" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </div>
                                </div>
                                {/* <div>
                                    <p>Available</p>
                                    <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7vw]" type="number" placeholder="0" />
                                </div> */}
                                <div>
                                    <p>Total Quantity</p>
                                    <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7vw]" type="number" placeholder="0" id="quantity-input" name="quantity-input"/>
                                </div>
                                <div>
                                    <p>Size</p>
                                    <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[10vw]" type="text" placeholder="Add size" id="size-input" name="size-input"/>
                                </div>
                            </div>
                            <div className="flex flex-row gap-[40px]">
                                <div>
                                    <p>Location</p>
                                    <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[10vw]" type="text" placeholder="Add location" id="location-input" name="location-input"/>
                                </div>
                                <div>
                                    <p>Material</p>
                                    <div className="flex items-center border-2 border-[#CCCECF] rounded-md h-[5vh] items-between" id="material-input">
                                        <input
                                            name="material-input"
                                            type="text"
                                            className="flex-1 outline-none px-2 py-2 min-w-[100px]"
                                            placeholder="Add material"/>
                                        {/* {showInput ? (
                                        <input
                                            type="text"
                                            value={inputValue}
                                            onChange={(e) => setInputValue(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            className="flex-1 outline-none px-2 py-2 min-w-[100px]"
                                            placeholder="Add tag"
                                            />
                                        ) : (
                                        <div className="flex items-center  items-between" id="material-input">
                                          {tags.map((tag, index) => (
                                            <div 
                                                key={index} 
                                                className="flex items-center gap-1 bg-[#143A4A] text-white px-2 py-1 rounded-md text-sm"
                                            >
                                                <span>{tag}</span>
                                                <button onClick={() => removeTag(tag)}>
                                                ×
                                                </button>
                                            </div>
                                            ))}
                                            <button onClick={(e) => setShowInput(true)} name="material-input" className="text-2xl leading-none px-2 hover:text-[#143A4A]">+</button>
                                        </div>
                                        )} */}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative w-[30vw] h-[40vh] rounded-xl border-2 border-gray-300 shadow-sm overflow-hidden flex items-center justify-center group cursor-pointer">
                            <img className="w-[30vw] h-[40vh] absolute inset-0 object-contain object-cover opacity-50 group-hover:opacity-40 transition" src={sampleImage.src} alt="Ceramic Plates" />
                            {/* Upload overlay */}
                            <label htmlFor="photo-input">
                                <div className="relative flex flex-col items-center justify-center text-center">
                                  {/* Upload text */}
                                      {/* Upload Icon */}
                                  <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60" fill="none">
                                      <path d="M30 7.5V37.5M30 7.5L42.5 20M30 7.5L17.5 20M52.5 37.5V47.5C52.5 48.8261 51.9732 50.0979 51.0355 51.0355C50.0979 51.9732 48.8261 52.5 47.5 52.5H12.5C11.1739 52.5 9.90215 51.9732 8.96447 51.0355C8.02678 50.0979 7.5 48.8261 7.5 47.5V37.5" stroke="black" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                  <p className="text-black font-display mt-2">Upload Photo</p>
                                  <input type="file" id="photo-input" name="photo-input" accept=".jpg, .png, .pdf" className="hidden"/>
                                </div>
                            </label>
                        </div>
                    </div>
                </form>
            </div>

        </div>
    )
}