"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import ceramicplates from "./ceramic_plates.png";
import { useBorrowCart } from "@/lib/store/useBorrowCart";
import Select from "@/components/Select";
import { useMediaQuery } from "react-responsive";

type Dishware = {
    id: string;
    name: string;
    description: string | null;
    material: string | null;
    size: string | null;
    location: string | null;
    unit?: number;
    qtyTotal: number;
    qtyBorrowed: number;
    category: string | null;
    primaryImageUrl: string | null;
    imageUrls: string[];
};

function formatDateRange(start: string, end: string): string {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    try {
        const [sy, sm, sd] = start.split("-").map(Number);
        const [ey, em, ed] = end.split("-").map(Number);
        const startStr = `${months[sm - 1] || ""} ${sd}, ${sy}`;
        const endStr = `${months[em - 1] || ""} ${ed}, ${ey}`;
        return `${startStr} - ${endStr}`;
    } catch {
        return "Select dates";
    }
}

export default function BorrowedItemPage({ params }: { params: Promise<{ id : string}>}) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { id } = React.use(params);
    const isMobile = useMediaQuery({ query: '(max-width: 810px)' });
    const isColumn = useMediaQuery({ query: '(max-width: 610px)' });

    const continueToBorrowHref = (() => {
        const start = searchParams.get("start");
        const end = searchParams.get("end");
        if (start && end) return `/user/borrow/search?start=${start}&end=${end}`;
        return "/user/borrow/search";
    })();
    const [item, setItem] = useState<Dishware | null>(null);
    const [loading, setLoading] = useState(true);

    const addItem = useBorrowCart((state) => state.addItem);
    const items = useBorrowCart((state) => state.items);
    const setDates = useBorrowCart((state) => state.setDates);
    const totalItems = Object.entries(items).filter(([, qty]) => qty > 0).length;
    const cartItemIds = Object.entries(items)
        .filter(([, qty]) => qty > 0)
        .map(([id]) => id);
    const isInCart = (item?.id && items[item.id] > 0) ?? false;

    const [cartThumbnails, setCartThumbnails] = useState<Dishware[]>([]);
    const [relatedItems, setRelatedItems] = useState<Dishware[]>([]);
    const [relatedScrollIndex, setRelatedScrollIndex] = useState(0);
    const [selectedQty, setSelectedQty] = useState<number>(0);
    const [qtyAvailableForDates, setQtyAvailableForDates] = useState<number | null>(null);

    

    // Sync dates from URL to cart
    useEffect(() => {
        const start = searchParams.get("start");
        const end = searchParams.get("end");
        if (start && end) setDates(start, end);
    }, [searchParams, setDates]);

    // Fetch cart items for thumbnails
    useEffect(() => {
        if (cartItemIds.length === 0) {
            setCartThumbnails([]);
            return;
        }
        fetch(`/api/dishware?ids=${cartItemIds.join(",")}`)
            .then((r) => r.json())
            .then((data) => setCartThumbnails(Array.isArray(data) ? data : []))
            .catch(() => setCartThumbnails([]));
    }, [cartItemIds.join(",")]);

    useEffect(() => {
        console.log("Fetching item with id:", id);
        const fetchItem = async () => {
            try {
                const response = await fetch(`/api/dishware/${id}`, {
                    method: "GET",
                });
                if (!response.ok) {
                    throw new Error("Failed to fetch item");
                }
                const data = await response.json();
                setItem(data);
            } catch (error) {
                console.error("Error fetching item:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchItem();
        }
    }, [id]);

    // Initialize selectedQty to the first valid quantity option (one unit) when item loads
    useEffect(() => {
        if (!item) return;
        const u = item.unit ?? 1;
        if (u > 0) setSelectedQty(u);
    }, [item?.id]);

    // Clamp selectedQty when availability decreases (e.g. after date-aware fetch completes)
    useEffect(() => {
        if (!item) return;
        const u = item.unit ?? 1;
        const avail = qtyAvailableForDates !== null ? qtyAvailableForDates : item.qtyTotal;
        const inCart = (items[item.id] || 0) * u;
        const remaining = Math.max(0, avail - inCart);
        const maxQty = u > 0 ? Math.floor(remaining / u) * u : 0;
        setSelectedQty((prev) => (maxQty > 0 && prev > maxQty ? maxQty : prev));
    }, [item, qtyAvailableForDates, items]);

    // Fetch date-aware availability when dates are selected
    useEffect(() => {
        const start = searchParams.get("start");
        const end = searchParams.get("end");
        if (!id || !start || !end) {
            setQtyAvailableForDates(null);
            return;
        }
        fetch(`/api/dishware/availability/${id}?startDate=${encodeURIComponent(start)}&endDate=${encodeURIComponent(end)}`)
            .then((r) => r.json())
            .then((data) => {
                if (data?.qtyAvailableForDates != null) {
                    setQtyAvailableForDates(Number(data.qtyAvailableForDates));
                } else {
                    setQtyAvailableForDates(null);
                }
            })
            .catch(() => setQtyAvailableForDates(null));
    }, [id, searchParams.get("start"), searchParams.get("end")]);

    // Fetch related items (same category, exclude current)
    useEffect(() => {
        if (!item?.category) {
            setRelatedItems([]);
            return;
        }
        fetch(`/api/dishware?category=${encodeURIComponent(item.category)}`)
            .then((r) => r.json())
            .then((data) => {
                const arr = Array.isArray(data) ? data : [];
                setRelatedItems(arr.filter((d: Dishware) => d.id !== item.id).slice(0, 6));
            })
            .catch(() => setRelatedItems([]));
    }, [item?.id, item?.category]);

    if (loading) {
        return <div className="bg-white min-h-screen min-w-screen text-black flex flex-col items-center justify-center">Loading...</div>;
    }

    if (!item) {
        return <div className="bg-white min-h-screen min-w-screen text-black flex flex-col items-center justify-center">Item not found</div>;
    }

    // unitSize = the "available in units of X" number (step size for borrowing), from DB
    // availableQty = date-aware availability when dates selected, else qtyTotal
    const unitSize = item.unit ?? 1;
    const availableQty = qtyAvailableForDates !== null ? qtyAvailableForDates : item.qtyTotal;
    const alreadyInCart = (items[item.id] || 0) * unitSize;
    const remainingQty = availableQty - alreadyInCart;
    const quantityOptions: number[] = [];
    if (unitSize > 0) {
        for (let qty = unitSize; qty <= remainingQty; qty += unitSize) {
            quantityOptions.push(qty);
        }
    }

    return (
        <div className="bg-white min-h-screen min-w-screen text-black flex flex-col">
            {/* header */}
            <div className = "flex flex-row bg-secondary items-center">
                <div className = "flex flex-col mx-10">
                    <p className="text-white font-lexend text-[14px] px-0.5 pt-3">Borrowing</p>
                    <div className={isMobile ? "flex flex-col background-black items-start" : "flex flex-row items-center gap-2 mt-[-1vh]"}>
                        <p className="text-white text-lg font-medium mt-[-2px]">
                            {searchParams.get("start") && searchParams.get("end")
                                ? formatDateRange(searchParams.get("start")!, searchParams.get("end")!)
                                : "Select dates"}
                        </p>
                        <div className="flex flex-row justify-items-center gap-1 mb-3">
                            <Link href="/user/borrow/dates" className="text-white font-lexend text-[14px] underline pl pr-1 py-2 mt-3 hover:no-underline">Change Dates</Link>
                            <svg className="mt-5" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 19 19" fill="none">
                                <path d="M2.375 13.6562V16.625H5.34375L14.0996 7.86915L11.1308 4.9004L2.375 13.6562ZM16.3954 5.57332C16.4688 5.50008 16.527 5.41308 16.5668 5.31731C16.6065 5.22154 16.6269 5.11887 16.6269 5.01519C16.6269 4.91151 16.6065 4.80884 16.5668 4.71307C16.527 4.6173 16.4688 4.53031 16.3954 4.45707L14.5429 2.60457C14.4697 2.53117 14.3827 2.47295 14.2869 2.43322C14.1911 2.3935 14.0885 2.37305 13.9848 2.37305C13.8811 2.37305 13.7784 2.3935 13.6827 2.43322C13.5869 2.47295 13.4999 2.53117 13.4267 2.60457L11.9779 4.05331L14.9467 7.02207L16.3954 5.57332Z" fill="white"/>
                            </svg>
                        </div>
                    </div>
                </div>
                <div className="flex-1"/>
                {/* Cart thumbnails - show item pictures when they have one; otherwise just the count */}
                {isInCart && (
                    <img
                        src={item.primaryImageUrl || ceramicplates.src}
                        alt={item.name}
                        className="w-10 h-10 object-cover rounded border border-white/50"
                    />
                )}
                {totalItems > 0 && (() => {
                    const itemsWithPics = cartThumbnails.filter((d) => d.primaryImageUrl && d.id !== item.id);
                    if (itemsWithPics.length === 0) return null;
                    return (
                        <div className="flex items-center gap-2">
                            {itemsWithPics.length > 3 ? (
                                <span className="text-white font-bold text-[18px] bg-white/20 rounded-full w-10 h-10 flex items-center justify-center">+{totalItems}</span>
                            ) : (
                                itemsWithPics.slice(0, 3).map((d) => (
                                    <img
                                        key={d.id}
                                        src={d.primaryImageUrl!}
                                        alt={d.name}
                                        className="w-10 h-10 object-cover rounded border border-white/50"
                                    />
                                ))
                            )}
                        </div>
                    );
                })()}
                <div className={isMobile ? "flex flex-col items-end gap-4 mx-10" : "flex items-center gap-4 mx-10"}>
                    <div className="text-white font-bold text-[18px]">{totalItems} Items</div>
                    <button
                        onClick={() => router.push('/user/borrow/confirm')}
                        className={`height-[50px] border-2 px-4 pt-3 pb-2 font-display rounded-[10px] border border-black transition-colors ${totalItems > 0 ? "bg-accent-1 border-primary shadow-[4px_4px_0_0_#08455A] text-black" : "bg-gray-200 text-black"}`}
                    >
                        Confirm Borrow
                    </button>
                </div>
            </div>
            {/* body */}
            <div className="font-sans flex flex-col px-[5vw] py-[4vh] p-8">
                <div className="flex flex-col gap-4 justify-items-start">
                    <div className="underline">
                        <Link
                        href={continueToBorrowHref}
                        className="font-lexend text-[15px] hover:underline cursor-pointer flex items-center gap-1"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none" className="rotate-180 mr-2">
                            <path d="M1 12.0833L6.54167 6.54167L1 1" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        Continue Borrow
                    </Link>

                    </div>
                    {/* <div className="flex flex-row items-center gap-4 justify-items-start mb-2">
                        <button 
                            className="font-lexend text-[15px] hover:underline cursor-pointer"
                        >
                            Inventory
                        </button>
                        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none">
                            <path d="M1 12.0833L6.54167 6.54167L1 1" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <button 
                            className="font-lexend text-[15px] hover:underline cursor-pointer"
                        >
                            Items
                        </button>
                        <svg xmlns="http://www.w3.org/2000/svg" width="8" height="14" viewBox="0 0 8 14" fill="none">
                            <path d="M1 12.0833L6.54167 6.54167L1 1" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <button className="font-lexend text-[15px]">{item.name}</button>
                    </div> */}
                    
                </div>

                <div className="flex flex-col justify-between max-w-[90vw] opacity-100 mt-[1vh] mb-[3vh]">
                    <h1 className="font-display w-[55vw] h-[5vh] opacity-100 text-h1 text-blacks mr-4 min-w-100 mt-[1vh]">{item.name}</h1>
                    <div className= {isColumn ? "flex flex-col justify-between max-w-[90vw] opacity-100 mt-[1vh] mb-[3vh]" : "flex flex-row justify-between max-w-[90vw] opacity-100 mt-[1vh] mb-[3vh]"}>
                        {/* left panel */}
                        <div className={isColumn ? "flex flex-col w- gap-[5vh] opacity-100" : "flex flex-col w-[55vw] gap-[5vh] opacity-100"}>
                            <div className="flex flex-col p-[1vh] items-start gap-[5vh] self-stretch w-[100%]">
                                <img 
                                    className={isColumn ? "w-[100%] h-auto object-cover border border-gray-300 rounded-lg font-sans text-sub" : "w-[45vw] h-auto object-cover border border-gray-300 rounded-lg font-sans text-sub"}
                                    src={item.primaryImageUrl || ceramicplates.src}
                                />
                                <p className="text-[18px] font-normal leading-normal">
                                    {item.description || "No description available"}
                                </p>
                                <div className={isMobile ? "flex flex-col py-[1vh] justify-between gap-[1vw] self-stretch" : "flex flex-row py-[1vh] justify-between gap-[1vw] self-stretch"}>
                                    {/* <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                        <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Select Quantity</p>
                                        <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">{item.category || "[No Category]"}</p>
                                    </div> */}
                                    <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                        <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Available</p>
                                        {/* <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">{Math.max(0, Math.min(item.qtyTotal || 0, (item.qtyTotal || 0) - (item.qtyBorrowed || 0)) - alreadyInCart)}</p> */}
                                        <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">{Math.max(availableQty - alreadyInCart)}</p>
                                    </div>
                                    <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                        <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Total Quantity</p>
                                        <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">{item.qtyTotal || 0}</p>
                                    </div>
                                    <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                        <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Material</p>
                                        <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">{item.material || "[No Material]"}</p>
                                    </div>
                                    <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                        <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Size</p>
                                        <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">{item.size || "[No Size]"}</p>
                                    </div>
                                    <div className="flex flex-col h-[6.1vh] gap-[0.5vh]">
                                        <p className="h-[2.1vh] text-[15px] font-lexend font-normal leading-none">Location</p>
                                        <p className="h-[2vh] font-lexend font-bold text-[18px] leading-none">{item.location || "[No Location]"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* right panel */}
                        <div className={isColumn ? "flex flex-col w-[100%] gap-[3vh] opacity-100" : "flex flex-col w-[35vw] gap-[3vh] opacity-100"}>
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
                                    Available in units of {unitSize}
                                </div>
                                <div className="flex flex-col font-sans w-[100%] gap-1 text-base">
                                    <p>Select Quantity</p>
                                    <div className="h-[5vh] w-[100%]">
                                        <Select
                                            value={selectedQty}
                                            onChange={(v) => setSelectedQty(Number(v))}
                                            options={quantityOptions.length > 0
                                                ? quantityOptions.map((qty) => ({ value: qty, label: String(qty) }))
                                                : [{ value: 0, label: "None available" }]}
                                            placeholder="None available"
                                            disabled={quantityOptions.length === 0}
                                            className="h-full"
                                        />
                                    </div>
                                    <button
    onClick={() => addItem(item.id, Math.floor(selectedQty / unitSize))}
    disabled={quantityOptions.length === 0}
    className="
        flex items-center justify-center text-center
        w-[100%] h-[69px]
        text-btn text-[var(--primary)] 
        rounded-[50px] border-[3px] border-primary 
        bg-accent-1 
        shadow-[4px_4px_0_0_var(--primary)] 
        pb-[18px]
        pt-[25px]
        transition-all duration-200
        hover:bg-secondary hover:text-white
        active:translate-x-[2px] active:translate-y-[2px] active:shadow-none
        disabled:opacity-50 mt-[2vh]
    "
>
    {isInCart ? "Add Again" : "Add to Borrow"}
</button>
                                </div>
                            </div>
                            {/* Related items carousel */}
                            {item.category && (
                                <div className="flex flex-col w-full gap-2 font-display">
                                    <div className="flex flex-row justify-between items-center">
                                        <h2 className="font-sans text-sub">{item.category}</h2>
                                        <Link
                                            href={`${continueToBorrowHref}${continueToBorrowHref.includes("?") ? "&" : "?"}category=${encodeURIComponent(item.category)}`}
                                            className="font-sans text-[1rem] underline hover:no-underline"
                                        >
                                            View All
                                        </Link>
                                    </div>
                                    <div className="flex flex-row items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setRelatedScrollIndex((i) => Math.max(0, i - 1))}
                                            disabled={relatedScrollIndex === 0}
                                            className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                                <path d="M15 19L8 12L15 5" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </button>
                                        <div className="flex flex-row overflow-hidden gap-4 flex-1 justify-center">
                                            {relatedItems.slice(relatedScrollIndex * 3, relatedScrollIndex * 3 + 3).map((related) => (
                                                <Link
                                                    key={related.id}
                                                    href={`/user/borrow/items/${related.id}${searchParams.get("start") && searchParams.get("end") ? `?start=${searchParams.get("start")}&end=${searchParams.get("end")}` : ""}`}
                                                    className="flex flex-col items-center w-[30%] min-w-[80px] gap-2 p-2 rounded-lg hover:bg-gray-50 transition"
                                                >
                                                    <img
                                                        className="h-20 w-full object-cover border border-gray-300 rounded-md shadow-[0_0_4px_0_#CCCECF]"
                                                        src={related.primaryImageUrl || ceramicplates.src}
                                                        alt={related.name}
                                                    />
                                                    <p className="font-sans text-sm text-center line-clamp-2">{related.name}</p>
                                                </Link>
                                            ))}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setRelatedScrollIndex((i) => Math.min(Math.ceil(relatedItems.length / 3) - 1, i + 1))}
                                            disabled={relatedScrollIndex >= Math.ceil(relatedItems.length / 3) - 1 || relatedItems.length <= 3}
                                            className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                                <path d="M9 19L16 12L9 5" stroke="#2C3538" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

}
