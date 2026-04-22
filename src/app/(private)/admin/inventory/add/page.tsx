"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import React from 'react';
import sampleImage from "./ceramic_plates 1.png";

export default function AddItemPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCancel = () => {
    router.push("/admin");
  };

  const handleImageClick = () => {
    if (!uploading) {
      fileInputRef.current?.click();
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setError("Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.");
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError("File too large. Maximum size is 5MB.");
      return;
    }

    setError("");
    setUploading(true);
    setUploadProgress("Image ready for upload");

    try {
      // Create a preview URL for the uploaded image
      setUploadedImageUrl(URL.createObjectURL(file));
      
      // The file is already stored in the input element (event.target)
      // It will be retrieved when the form is submitted
      console.log("Image selected:", file.name, file.size, "bytes");
      
      setTimeout(() => setUploadProgress(""), 2000);
    } catch (error) {
      console.error("Error preparing image:", error);
      setError("Failed to prepare image");
      setUploadProgress("");
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const handler = async (event: SubmitEvent) => {
      event.preventDefault();

      if (submitting) return;
      
      setSubmitting(true);
      setError("");

      const fd = new FormData(form);
      
      // Get form values
      const name = fd.get("item-name-input") as string;
      const description = fd.get("description-input") as string;
      const qtyTotal = Number(fd.get("quantity-input"));
      const unit = Number(fd.get("unit-input")) || 1;
      const category = fd.get("type-input") as string;
      const materialRaw = fd.get("material-input") as string;
      const material = materialRaw?.trim().toLowerCase() || null;
      const location = fd.get("location-input") as string;
      const size = fd.get("size-input") ? fd.get("size-input") : null;

      // Validate required fields
      if (!name || name.trim().length === 0) {
        setError("Item name is required");
        setSubmitting(false);
        return;
      }

      if (!qtyTotal || qtyTotal < 0) {
        setError("Total quantity must be a non-negative number");
        setSubmitting(false);
        return;
      }

      try {
        console.log('Creating dishware item...');
        
        // Create the dishware item first
        const response = await fetch('/api/dishware', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name.trim(),
            description: description?.trim() || null,
            qtyTotal,
            unit: Math.max(1, unit),
            category: category?.trim() || null,
            material: material?.trim() || null,
            location: location?.trim() || null,
            size: size,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Server response: ", errorData);
          setError(errorData.error || "Failed to create item");
          setSubmitting(false);
          return;
        }

        const data = await response.json();
        console.log("Item created successfully: ", data);

        // If there's an image, upload it
        const imageFile = fd.get("image-file") as File;
        if (imageFile && imageFile.size > 0) {
          console.log('Uploading image...');
          const imageFormData = new FormData();
          imageFormData.append('images', imageFile);

          const imageResponse = await fetch(`/api/dishware/${data.id}/images?setPrimary=true`, {
            method: 'POST',
            body: imageFormData,
          });

          if (!imageResponse.ok) {
            console.warn('Image upload failed, but item was created');
          } else {
            console.log('Image uploaded successfully');
          }
        }

        // Navigate to the inventory page
        router.push("/admin");
      } catch (err) {
        console.error('Network error:', err);
        setError("Failed to create item. Please try again.");
        setSubmitting(false);
      }
    };

    form.addEventListener("submit", handler);
    return () => form.removeEventListener("submit", handler);
  }, [submitting, router]);

  return (
        <div className="bg-white min-h-screen min-w-screen p-8 text-black flex flex-col px-[5vw] py-[4vh]">
            {/* Error message */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                </div>
            )}
            
            {/* upper portion */}
            <div className="font-sans flex flex-col">
                <form ref={formRef} onSubmit={(e) => e.preventDefault()}>
                <div className="font-display flex flex-row justify-between items-center">
                    <div className="flex flex-row justify-between items-center mb-4 content-center"> 
                        <h2 className="text-sub text-blacks mr-4 mt-[1vh]">Add Item</h2>
                    </div>
                    <div className="flex flex-row justify-between items-center mb-4">
                        <button 
                            type="button"
                            onClick={handleCancel}
                            className="flex items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent-orange border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]"
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={submitting}
                            className="flex items-center justify-center text-center text-[1rem] text-black rounded-[50px] bg-accent border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw] disabled:opacity-50"
                        >
                            {submitting ? "Saving..." : "Save Changes"}
                        </button>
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
                                <div className="relative rounded-lg h-[5vh] w-[10vw] overflow-hidden border-2 border-[#CCCECF]">
                                  <select
                                    name="type-input"
                                    id="item-type"
                                    defaultValue=""
                                    className="bg-white text-black appearance-none w-full h-full px-2 pr-8 rounded-lg focus:ring-0 focus:shadow-none border-0"
                                  >
                                    <option value="" disabled hidden>
                                      Select
                                    </option>
                                    <option value="Glassware">Glassware</option>
                                    <option value="Dishware">Dishware</option>
                                    <option value="Silverware">Silverware</option>
                                    <option value="Tablecloths">Tablecloths</option>
                                    <option value="Pitchers/Dispensers">Pitchers/Dispensers</option>
                                    <option value="Plastic Foodware">Plastic Foodware</option>
                                    <option value="Other">Other</option>
                                  </select>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                  >
                                    <path
                                      d="M19 9L12 16L5 9"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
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
                                    <p>Unit Size</p>
                                    <input className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7vw]" type="number" placeholder="1" min={1} defaultValue={1} id="unit-input" name="unit-input"/>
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
                                    <div className="flex items-center border-2 border-[#CCCECF] rounded-md h-[5vh] items-between overflow-hidden shadow-none" id="material-input">
                                        <input
                                            name="material-input"
                                            type="text"
                                            className="flex-1 outline-none px-2 py-2 min-w-[100px] border-0 shadow-none bg-transparent focus:ring-0 focus:shadow-none"
                                            placeholder="Add material"/>
                                        {/* {showInput ? (
                                        <input
                                            type="text"
                                            value={inputValue}
                                            onChange={(e) => setInputValue(e.target.value)}
                                            onKeyDown={handleKeyDown}
                                            className="flex-1 outline-none px-2 py-2 min-w-[100px] shadow-none border-0 bg-transparent"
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
                        <div 
                            className="relative w-[30vw] h-[40vh] rounded-xl border-2 border-gray-300 shadow-sm overflow-hidden flex items-center justify-center group cursor-pointer"
                            onClick={handleImageClick}
                        >
                            {/* Background image or uploaded preview */}
                            {uploadedImageUrl ? (
                                <img className="w-full h-full absolute inset-0 object-cover" src={uploadedImageUrl} alt="Preview" />
                            ) : (
                                <img className="w-[30vw] h-[40vh] absolute inset-0 object-cover opacity-50 group-hover:opacity-40 transition" src={sampleImage.src} alt="Ceramic Plates" />
                            )}
                            
                            {/* Upload overlay */}
                            <div className="relative flex flex-col items-center justify-center text-center z-10 pointer-events-none">
                                {/* Upload Icon */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60" fill="none">
                                    <path d="M30 7.5V37.5M30 7.5L42.5 20M30 7.5L17.5 20M52.5 37.5V47.5C52.5 48.8261 51.9732 50.0979 51.0355 51.0355C50.0979 51.9732 48.8261 52.5 47.5 52.5H12.5C11.1739 52.5 9.90215 51.9732 8.96447 51.0355C8.02678 50.0979 7.5 48.8261 7.5 47.5V37.5" stroke="black" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                                <p className="text-black font-display mt-2">
                                    {uploading ? "Uploading..." : uploadedImageUrl ? "Change Photo" : "Upload Photo"}
                                </p>
                                {uploadProgress && <p className="text-sm text-gray-600 mt-1">{uploadProgress}</p>}
                            </div>
                            
                            {/* Hidden file input */}
                            <input 
                                type="file" 
                                id="image-file" 
                                name="image-file" 
                                ref={fileInputRef}
                                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                                onChange={handleImageUpload}
                                className="hidden"
                            />
                        </div>
                    </div>
                </form>
            </div>

        </div>
    )
}