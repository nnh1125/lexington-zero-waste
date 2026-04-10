"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import sampleImage from "./ceramic_plates 1.png";

export default function ViewItemPage({ params }: { params: Promise<{ id: string }> }) {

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
        createdAt: string;
        updatedAt: string;
    };
    type BorrowForItem = {
        id: string;
        borrowerName: string;
        email: string;
        phone: string | null;
        pickupAt: string;
        returnDueAt: string;
        status: string;
        notes: string | null;
        qtyBorrowed: number;
    };

    const router = useRouter();
    const { id } = React.use(params);
    const [item, setItem] = useState<Dishware | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [borrowTab, setBorrowTab] = useState<"current" | "past">("current");
    const [borrows, setBorrows] = useState<BorrowForItem[]>([]);
    const [borrowsLoading, setBorrowsLoading] = useState(false);

    useEffect(() => {
        if (!id) return;
        fetchitemdata();
    }, [id]);

    useEffect(() => {
        if (!id) return;
        const fetchBorrows = async () => {
            setBorrowsLoading(true);
            try {
                const res = await fetch(`/api/dishware/${id}/borrows?tab=${borrowTab}`);
                const data = await res.json();
                if (res.ok) setBorrows(data);
                else setBorrows([]);
            } catch {
                setBorrows([]);
            } finally {
                setBorrowsLoading(false);
            }
        };
        fetchBorrows();
    }, [id, borrowTab]);

    const fetchitemdata = async () => {
        // Fetch item data based on the id
        console.log("Fetching data for item ID:", id);
        setLoading(true);
        try {
            const res = await fetch(`/api/dishware/${id}`);

            const json = await res.json();

            if (!res.ok) {
                setError(json.error || "Failed to fetch item");
            } else {
                setItem(json);
                setError("");
            }
        } catch (error) {
            console.error("Error fetching item data:", error);
            setError("Failed to fetch item data");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white min-h-screen min-w-screen p-8 text-black flex items-center justify-center">
                <p className="text-xl">Loading...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-white min-h-screen min-w-screen p-8 text-black flex items-center justify-center">
                <div className="text-center">
                    <p className="text-xl text-red-600 mb-4">Error: {error}</p>
                    <button 
                        onClick={fetchitemdata}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    if (!item) {
        return (
            <div className="bg-white min-h-screen min-w-screen p-8 text-black flex items-center justify-center">
                <p className="text-xl">Item not found</p>
            </div>
        );
    }

    const qtyAvailable = item.qtyTotal - item.qtyBorrowed;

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

    const handleEdit = () => {
        router.push(`/admin/inventory/${id}/edit`);
    };

    return (
        <div className="bg-white min-h-screen min-w-screen p-6 md:p-8 text-black flex flex-col md:px-[5vw] py-[4vh] overflow-hidden">
            <div className="font-sans flex flex-col w-full">
                
                {/* Breadcrumbs */}
                <div className="flex flex-row flex-wrap items-center gap-2 sm:gap-4 justify-start mb-6 lg:mb-2">
                    <button 
                        onClick={() => router.push("/admin/")}
                        className="font-lexend text-sm sm:text-[15px] hover:underline cursor-pointer"
                    >
                        Inventory
                    </button>
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none" className="shrink-0">
                        <path d="M1 12.0833L6.54167 6.54167L1 1" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <button 
                        onClick={() => router.push(`/admin/?category=${encodeURIComponent(item.category || "")}`)}
                        className="font-lexend text-sm sm:text-[15px] hover:underline cursor-pointer"
                    >
                        {item.category || "Uncategorized"}
                    </button>
                    <svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none" className="shrink-0">
                        <path d="M1 12.0833L6.54167 6.54167L1 1" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="font-lexend text-sm sm:text-[15px]">{item.name}</span>
                </div>

                {/* Main Content Layout (Responsive Flex) */}
                <div className="flex flex-col lg:flex-row justify-between w-full lg:max-w-[90vw] gap-8 lg:gap-0 mt-[1vh] mb-[3vh]">
                    
                    {/* LEFT COLUMN: Title, Actions, Details (Order 2 on mobile, Order 1 on Desktop) */}
                    <div className="order-2 lg:order-1 flex flex-col w-full lg:w-[55vw] gap-[3vh] min-w-0">
                        
                        {/* Title & Action Buttons */}
                        <div className="flex flex-row flex-wrap items-center font-display w-full gap-4 lg:gap-[3vh]">
                            <h1 className="text-4xl md:text-h1 text-blacks mr-4 min-w-0 break-words flex-1 lg:flex-none mt-[1vh]">
                                {item.name}
                            </h1>
                            
                            {/* Buttons Container */}
                            <div className="flex items-center flex-wrap gap-2 sm:gap-3 shrink-0">
                                <button 
                                    onClick={handleEdit}
                                    className="flex items-center justify-center px-4 py-2 sm:px-[1.1vw] lg:h-[5vh] lg:min-w-23 gap-[0.5vh] bg-white border-2 border-[#037C57] rounded-full shadow-[2px_2px_0_0_#037C57] text-[#037C57] leading-none shrink-0 hover:bg-green-50 transition-colors"
                                >
                                    <span className="hidden sm:inline font-semibold">Edit</span>
                                    <svg className="shrink-0" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C20.8027 6.94749 20.8762 6.8376 20.9264 6.71663C20.9766 6.59565 21.0024 6.46597 21.0024 6.335C21.0024 6.20403 20.9766 6.07435 20.9264 5.95338C20.8762 5.83241 20.8027 5.72252 20.71 5.63L18.37 3.29C18.2775 3.1973 18.1676 3.12375 18.0466 3.07357C17.9257 3.02339 17.796 2.99756 17.665 2.99756C17.534 2.99756 17.4043 3.02339 17.2834 3.07357C17.1624 3.12375 17.0525 3.1973 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z" fill="#037C57"/>
                                    </svg>
                                </button>
                                <button 
                                    onClick={handleDelete}
                                    className="flex items-center justify-center px-4 py-2 sm:px-[1.1vw] lg:h-[5vh] lg:min-w-28 gap-[0.5vh] bg-white border-2 border-[#CC3D30] rounded-full shadow-[2px_2px_0_0_#CC3D30] text-[#CC3D30] leading-none shrink-0 hover:bg-red-50 transition-colors"
                                >
                                    <span className="hidden sm:inline font-semibold">Delete</span>
                                    <svg className="shrink-0" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                        <path d="M7 21C6.45 21 5.97934 20.8043 5.588 20.413C5.19667 20.0217 5.00067 19.5507 5 19V6C4.71667 6 4.47934 5.904 4.288 5.712C4.09667 5.52 4.00067 5.28267 4 5C3.99934 4.71733 4.09534 4.48 4.288 4.288C4.48067 4.096 4.718 4 5 4H9C9 3.71667 9.096 3.47933 9.288 3.288C9.48 3.09667 9.71734 3.00067 10 3H14C14.2833 3 14.521 3.096 14.713 3.288C14.905 3.48 15.0007 3.71733 15 4H19C19.2833 4 19.521 4.096 19.713 4.288C19.905 4.48 20.0007 4.71733 20 5C19.9993 5.28267 19.9033 5.52033 19.712 5.713C19.5207 5.90567 19.2833 6.00133 19 6V19C19 19.55 18.8043 20.021 18.413 20.413C18.0217 20.805 17.5507 21.0007 17 21H7ZM10 17C10.2833 17 10.521 16.904 10.713 16.712C10.905 16.52 11.0007 16.2827 11 16V9C11 8.71667 10.904 8.47933 10.712 8.288C10.52 8.09667 10.2827 8.00067 10 8C9.71734 7.99933 9.48 8.09533 9.288 8.288C9.096 8.48067 9 8.718 9 9V16C9 16.2833 9.096 16.521 9.288 16.713C9.48 16.905 9.71734 17.0007 10 17ZM14 17C14.2833 17 14.521 16.904 14.713 16.712C14.905 16.52 15.0007 16.2827 15 16V9C15 8.71667 14.904 8.47933 14.712 8.288C14.52 8.09667 14.2827 8.00067 14 8C13.7173 7.99933 13.48 8.09533 13.288 8.288C13.096 8.48067 13 8.718 13 9V16C13 16.2833 13.096 16.521 13.288 16.713C13.48 16.905 13.7173 17.0007 14 17Z" fill="#CC3D30"/>
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <hr className="my-4 border-gray-300"/>
                        
                        <div className="flex flex-col lg:p-[1vh] items-start gap-[1vh] w-full">
                            <p className="text-[18px] font-normal leading-normal">
                                {item.description || "No description available."}
                            </p>
                        </div>
                        
                        {/* Stats Grid: 1 col on mobile, 3 cols on md+ */}
                        <div className="flex flex-col gap-[20px] w-full lg:w-[55vw] py-[2vh]">
                            {/* Row 1 */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-4 w-full">
                                <div className="flex flex-col items-start gap-[10px] min-w-0">
                                    <p className="text-help text-ink-500 leading-none">Item Type</p>
                                    <p className="text-p font-bold text-ink-900 leading-none break-words">{item.category || "N/A"}</p>
                                </div>
                                <div className="flex flex-col items-start gap-[10px] min-w-0">
                                    <p className="text-help text-ink-500 leading-none">Available</p>
                                    <p className="text-p font-bold text-ink-900 leading-none break-words">{qtyAvailable}</p>
                                </div>
                                <div className="flex flex-col items-start gap-[10px] min-w-0">
                                    <p className="text-help text-ink-500 leading-none">Total Quantity</p>
                                    <p className="text-p font-bold text-ink-900 leading-none break-words">{item.qtyTotal}</p>
                                </div>
                            </div>

                            {/* Row 2 */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-4 w-full mt-4 md:mt-0">
                                <div className="flex flex-col items-start gap-[10px] min-w-0">
                                    <p className="text-help text-ink-500 leading-none">Material</p>
                                    <p className="text-p font-bold text-ink-900 leading-none break-words">{item.material || "N/A"}</p>
                                </div>
                                <div className="flex flex-col items-start gap-[10px] min-w-0">
                                    <p className="text-help text-ink-500 leading-none">Size</p>
                                    <p className="text-p font-bold text-ink-900 leading-none break-words">{item.size || "N/A"}</p>
                                </div>
                                <div className="flex flex-col items-start gap-[10px] min-w-0">
                                    <p className="text-help text-ink-500 leading-none">Location</p>
                                    <p className="text-p font-bold text-ink-900 leading-none break-words">{item.location || "N/A"}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Image (Order 1 on mobile, Order 2 on Desktop) */}
                    <div className="order-1 lg:order-2 relative w-full sm:w-[70%] md:w-[50%] lg:w-[27vw] aspect-[3/4] lg:aspect-auto lg:h-[36vh] rounded-xl border-2 border-gray-300 shadow-sm overflow-hidden flex items-center justify-center group self-center lg:self-start shrink-0">
                        <img 
                            className="absolute inset-0 w-full h-full object-cover" 
                            src={item.primaryImageUrl || sampleImage.src} 
                            alt={item.name} 
                        />
                    </div>
                        
                </div>

                {/* Borrows section */}
                <div className="mt-8 w-full max-w-[90vw]">
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                        <button
                            onClick={() => setBorrowTab("current")}
                            className={`px-6 sm:px-8 py-2 rounded-full text-btn transition-all ${
                                borrowTab === "current"
                                    ? "bg-primary text-white shadow-hard"
                                    : "bg-white border-2 border-primary text-primary hover:bg-ink-100"
                            }`}
                        >
                            Current Borrows
                        </button>
                        <button
                            onClick={() => setBorrowTab("past")}
                            className={`px-6 sm:px-8 py-2 rounded-full text-btn transition-all ${
                                borrowTab === "past"
                                    ? "bg-primary text-white shadow-hard"
                                    : "bg-white border-2 border-primary text-primary hover:bg-ink-100"
                            }`}
                        >
                            Past Borrows
                        </button>
                    </div>

                    {borrowsLoading ? (
                        <p className="font-lexend text-[14px] text-gray-500">Loading borrows...</p>
                    ) : borrows.length === 0 ? (
                        <p className="font-lexend text-[14px] text-gray-500">
                            No {borrowTab} borrows for this item.
                        </p>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {borrows.map((b) => (
                                <div
                                    key={b.id}
                                    className="flex flex-col bg-white border-2 border-ink-200 rounded-lg p-4 sm:p-6 gap-6 shadow-sm"
                                >
                                    {/* Borrow Header - Wrapped for mobile */}
                                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                        <div className="flex flex-wrap items-center gap-4">
                                            <h3 className="text-2xl sm:text-h2 text-ink-900 font-regular">
                                                {b.borrowerName}
                                            </h3>
                                            <span className="text-sm sm:text-nav flex items-center justify-center gap-[5px] px-[15px] py-2 sm:py-[10px] rounded-full bg-primary text-white leading-none whitespace-nowrap">
                                                {b.qtyBorrowed} borrowed
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => router.push("/admin/borrows")}
                                            className="text-sm sm:text-nav w-full sm:w-auto text-center px-6 py-2 sm:py-1.5 border-2 border-primary text-primary rounded-full shadow-[2px_2px_0_0_#08455A] hover:bg-primary hover:text-white transition-all leading-none shrink-0"
                                        >
                                            See Full Borrow
                                        </button>
                                    </div>

                                    {/* Borrow Details Grid */}
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4 sm:gap-x-8">
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-help text-ink-400 leading-none mb-1.5">Borrowed</span>
                                            <span className="text-p font-bold text-black leading-none break-words">
                                                {new Date(b.pickupAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                            </span>
                                        </div>

                                        <div className="flex flex-col min-w-0">
                                            <span className="text-help text-ink-400 leading-none mb-1.5">Return by</span>
                                            <span className="text-p font-bold text-black leading-none break-words">
                                                {new Date(b.returnDueAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                            </span>
                                        </div>

                                        <div className="flex flex-col min-w-0">
                                            <span className="text-help text-ink-400 leading-none mb-1.5">Quantity</span>
                                            <span className="text-p font-bold text-black leading-none break-words">{b.qtyBorrowed}</span>
                                        </div>

                                        <div className="flex flex-col min-w-0">
                                            <span className="text-help text-ink-400 leading-none mb-1.5">Email</span>
                                            <span className="text-p font-bold text-black leading-none break-words">{b.email}</span>
                                        </div>

                                        <div className="flex flex-col min-w-0">
                                            <span className="text-help text-ink-400 leading-none mb-1.5">Phone</span>
                                            <span className="text-p font-bold text-black leading-none break-words">{b.phone || "—"}</span>
                                        </div>

                                        <div className="flex flex-col min-w-0">
                                            <span className="text-help text-ink-400 leading-none mb-1.5">Purpose</span>
                                            <span className="text-p font-bold text-black leading-none break-words">{b.notes || "—"}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

        </div>
    )
}