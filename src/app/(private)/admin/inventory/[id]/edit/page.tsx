"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import sampleImage from "./ceramic_plates 1.png";

type Dishware = {
    id: string;
    name: string;
    description: string | null;
    material: string | null;
    size: string | null;
    location: string | null;
    qtyTotal: number;
    qtyBorrowed: number;
    category: string | null;
    primaryImageUrl: string | null;
    imageUrls: string[];
    unit: number;
};

export default function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = React.use(params);
    
    const [item, setItem] = useState<Dishware | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [localImagePreview, setLocalImagePreview] = useState<string | null>(null);
    const pendingImageRef = React.useRef<File | null>(null);
    const previewBlobUrlRef = React.useRef<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        return () => {
            if (previewBlobUrlRef.current) {
                URL.revokeObjectURL(previewBlobUrlRef.current);
                previewBlobUrlRef.current = null;
            }
        };
    }, []);
    
    // Form state
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [qtyTotal, setQtyTotal] = useState(0);
    const [material, setMaterial] = useState("");
    const [size, setSize] = useState<string | null>(null);
    const [location, setLocation] = useState("");
    const [unit, setUnit] = useState<number | null>(1);

    useEffect(() => {
        if (!id) return;
        fetchItemData();
    }, [id]);

    const fetchItemData = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/dishware/${id}`);
            const json = await res.json();

            if (!res.ok) {
                setError(json.error || "Failed to fetch item");
            } else {
                setItem(json);
                // Populate form fields
                setName(json.name || "");
                setDescription(json.description || "");
                setCategory(json.category || "");
                setQtyTotal(json.qtyTotal || 0);
                setMaterial(json.material || "");
                setSize(json.size);
                setLocation(json.location || "");
                setUnit(json.unit || 1);
                setError("");
            }
        } catch (error) {
            console.error("Error fetching item data:", error);
            setError("Failed to fetch item data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!name.trim()) {
            setError("Item name is required");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const res = await fetch(`/api/dishware/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: name.trim(),
                    description: description.trim() || "",
                    category: category.trim() || null,
                    qtyTotal,
                    material: material.trim() || null,
                    size: size || null,
                    location: location.trim() || null,
                    unit: unit ?? 1,
                }),
            });

            const json = await res.json();

            if (!res.ok) {
                setError(json.error || "Failed to update item");
            } else {
                const pending = pendingImageRef.current;
                if (pending) {
                    const imageFormData = new FormData();
                    imageFormData.append("images", pending);
                    const imageRes = await fetch(`/api/dishware/${id}/images?setPrimary=true`, {
                        method: "POST",
                        body: imageFormData,
                    });
                    const imageJson = await imageRes.json().catch(() => ({}));
                    if (!imageRes.ok) {
                        setError(
                            (imageJson as { error?: string }).error ||
                                "Item saved, but the image could not be uploaded. Try again."
                        );
                        setSaving(false);
                        return;
                    }
                }
                if (previewBlobUrlRef.current) {
                    URL.revokeObjectURL(previewBlobUrlRef.current);
                    previewBlobUrlRef.current = null;
                }
                pendingImageRef.current = null;
                setLocalImagePreview(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
                router.push(`/admin/inventory/${id}/view`);
            }
        } catch (error) {
            console.error("Error updating item:", error);
            setError("Failed to update item");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this item? This action cannot be undone.")) {
            return;
        }

        try {
            const res = await fetch(`/api/dishware/${id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                // Successfully deleted (204 No Content)
                router.push("/admin/");
            } else {
                // Error response - try to parse JSON if available
                try {
                    const json = await res.json();
                    setError(json.error || "Failed to delete item");
                } catch {
                    setError("Failed to delete item");
                }
            }
        } catch (error) {
            console.error("Error deleting item:", error);
            setError("Failed to delete item");
        }
    };

    const handleCancel = () => {
        if (previewBlobUrlRef.current) {
            URL.revokeObjectURL(previewBlobUrlRef.current);
            previewBlobUrlRef.current = null;
        }
        pendingImageRef.current = null;
        setLocalImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        router.push(`/admin/inventory/${id}/view`);
    };

    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files || files.length === 0) return;

        const file = files[0];

        const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
        if (!allowedTypes.includes(file.type)) {
            setError("Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.");
            return;
        }

        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            setError("File too large. Maximum size is 5MB.");
            return;
        }

        setError("");
        if (previewBlobUrlRef.current) {
            URL.revokeObjectURL(previewBlobUrlRef.current);
            previewBlobUrlRef.current = null;
        }
        const url = URL.createObjectURL(file);
        previewBlobUrlRef.current = url;
        pendingImageRef.current = file;
        setLocalImagePreview(url);
    };

    const handleImageClick = () => {
        if (!saving) {
            fileInputRef.current?.click();
        }
    };

    if (loading) {
        return (
            <div className="bg-white min-h-screen min-w-screen p-8 text-black flex items-center justify-center">
                <p className="text-xl">Loading...</p>
            </div>
        );
    }

    if (error && !item) {
        return (
            <div className="bg-white min-h-screen min-w-screen p-8 text-black flex items-center justify-center">
                <div className="text-center">
                    <p className="text-xl text-red-600 mb-4">Error: {error}</p>
                    <button 
                        onClick={fetchItemData}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const qtyAvailable = qtyTotal - (item?.qtyBorrowed || 0);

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
                <div className="font-display flex flex-row justify-between items-center">
                    <div className="flex flex-row justify-between items-center mb-4 content-center"> 
                        <h2 className="font-display text-h1 text-blacks mr-4 mt-[1vh]">Edit Item</h2>
                        <button 
                            onClick={handleDelete}
                            className="flex items-center gap-2 justify-center text-center text-[1rem] text-[#CC3D30] rounded-[50px] border-[2px] border-[#CC3D30] shadow-[2px_2px_0_0_#CC3D30] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw]"
                        >
                            Delete Item
                        </button>
                    </div>
                    <div className="flex flex-row justify-between items-center mb-4">
                        <button 
                            onClick={handleCancel}
                            className="flex items-center justify-center text-center text-[1rem] text-(--primary) rounded-[50px] bg-accent-orange border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw] active:bg-(--primary) active:text-(--neutral-light)"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center justify-center text-center text-[1rem] text-(--primary) rounded-[50px] bg-accent border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1.5vw] py-[0.5vh] pt-[1vh] mr-[0.5vw] disabled:opacity-50 active:bg-(--primary) active:text-(--neutral-light)"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>
                <hr className="my-4 border-gray-300 mt-[-2] h-2" />
                <div className="flex flex-row">
                    <div className="w-[65%] flex flex-col gap-4 pr-8">
                        <div>
                            <p>Item Name</p>
                            <input 
                                className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[6vh] mb-[-8] w-[100%]" 
                                type="text" 
                                placeholder="Ceramic Plates"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div>
                            <p>Description</p>
                            <textarea 
                                className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[18vh] w-[100%]" 
                                placeholder="Ceramic plates are a sustainable alternative to plastic plates."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                        <div className="flex flex-row gap-12">
                            <div>
                                <p>Item Type</p>
                                <div className="relative flex items-center rounded-lg px-2 py-2 h-[5vh] w-[10vw] justify-between overflow-hidden border-2 border-[#CCCECF] text-black">
                                    <select 
                                        className="bg-white text-black appearance-none w-full pr-8 rounded-lg border-0 focus:ring-0 focus:outline-none"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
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
                                    <svg xmlns="http://www.w3.org/2000/svg" className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none w-6 h-6" viewBox="0 0 24 24" fill="none">
                                        <path d="M19 9L12 16L5 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </div>
                            </div>
                            <div>
                                <p>Available</p>
                                <input 
                                    className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7vw] bg-gray-100" 
                                    type="number" 
                                    value={qtyAvailable}
                                    disabled
                                    title="Calculated as Total Quantity - Borrowed"
                                />
                            </div>
                            <div>
                                <p>Total Quantity</p>
                                <input 
                                    className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7vw]" 
                                    type="number" 
                                    placeholder="100"
                                    value={qtyTotal}
                                    onChange={(e) => setQtyTotal(parseInt(e.target.value) || 0)}
                                    min="0"
                                />
                            </div>
                            <div>
                                <p>Unit Size</p>
                                <input 
                                    className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[7.5vw]" 
                                    type="number" 
                                    placeholder="10"
                                    min="1"
                                    value={unit || ""}
                                    onChange={(e) => setUnit(e.target.value === "" ? null : parseInt(e.target.value))}
                                />
                            </div>
                        </div>
                        <div className="flex flex-row gap-8">
                            <div>
                                <p>Location</p>
                                <input 
                                    className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[10vw]" 
                                    type="text" 
                                    placeholder="Lexington, MA"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                />
                            </div>
                            <div>
                                <p>Size</p>
                                <input 
                                    className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[10vw]" 
                                    type="text" 
                                    placeholder="e.g., Large, 10 oz"
                                    value={size || ""}
                                    onChange={(e) => setSize(e.target.value || null)}
                                />
                            </div>
                            <div>
                                <p>Material</p>
                                <input 
                                    className="border-2 border-[#CCCECF] rounded-md px-2 py-2 flex h-[5vh] w-[20vw]" 
                                    type="text" 
                                    placeholder="Ceramic, Glass, etc."
                                    value={material}
                                    onChange={(e) => setMaterial(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <div 
                        className="relative w-[30vw] h-[40vh] rounded-xl border-2 border-gray-300 overflow-hidden flex items-center justify-center group cursor-pointer"
                        onClick={handleImageClick}
                    >
                        <input 
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageSelect}
                            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                            className="hidden"
                            disabled={saving}
                        />
                        <img 
                            className="w-[30vw] h-[40vh] absolute inset-0 object-cover opacity-50 group-hover:opacity-40 transition" 
                            src={localImagePreview || item?.primaryImageUrl || sampleImage.src} 
                            alt={name || "Item image"} 
                        />
                        {/* Upload overlay */}
                        <div className="relative flex flex-col items-center justify-center text-center">
                            {saving ? (
                                <div className="flex flex-col items-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mb-2"></div>
                                    <p className="text-black font-display">Saving...</p>
                                </div>
                            ) : (
                                <>
                                    {/* Upload Icon */}
                                    <svg className="brightness-0" xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60" fill="none">
                                        <path d="M30 7.5V37.5M30 7.5L42.5 20M30 7.5L17.5 20M52.5 37.5V47.5C52.5 48.8261 51.9732 50.0979 51.0355 51.0355C50.0979 51.9732 48.8261 52.5 47.5 52.5H12.5C11.1739 52.5 9.90215 51.9732 8.96447 51.0355C8.02678 50.0979 7.5 48.8261 7.5 47.5V37.5" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    {/* Upload text */}
                                    <p className="text-black font-display mt-2">
                                        {localImagePreview || item?.primaryImageUrl ? "Change Photo" : "Upload Photo"}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}