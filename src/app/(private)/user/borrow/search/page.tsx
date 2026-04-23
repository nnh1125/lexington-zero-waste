"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import InventoryItems from "./InventoryItems";
import { useBorrowCart } from "@/lib/store/useBorrowCart";

type DishItem = {
  id: string;
  name: string;
  category?: string | null;
  material?: string | null;
  size?: string | null;
  location?: string | null;
  primaryImageUrl?: string | null;
  qtyAvailableForDates?: number | null;
  qtyAvailable?: number | null;
  description?: string | null;
  qtyTotal: number;
  qtyBorrowed: number;
};

/**
 * Helper to format date strings "YYYY-MM-DD" into "Month Day, Year"
 */
function formatDateRange(start: string, end: string): string {
  if (!start || !end || !start.includes("-")) return "Select dates";
  
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  try {
    const [sy, sm, sd] = start.split("-").map(Number);
    const [ey, em, ed] = end.split("-").map(Number);
    
    if (isNaN(sm) || isNaN(em)) return "Select dates";
    
    return `${months[sm - 1] || ""} ${sd}, ${sy} - ${months[em - 1] || ""} ${ed}, ${ey}`;
  } catch {
    return "Select dates";
  }
}

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // 1. SAFE PARAM EXTRACTION (Fixes the crash)
  const startDate = searchParams.get("start") || "";
  const endDate = searchParams.get("end") || "";

  // Cart Store
  const items = useBorrowCart((s) => s.items);
  const setDates = useBorrowCart((s) => s.setDates);

  // Component State
  const [dishware, setDishware] = useState<DishItem[]>([]);
  const [cartThumbnails, setCartThumbnails] = useState<{ id: string; name: string; primaryImageUrl: string | null }[]>([]);
  const [nameFilter, setNameFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const unitsPerPage = 5;

  // 2. REACTIVE FILTERING (Fixes the Fork disappearing problem)
  // This calculates "visibleItems" on every render based on what's in the cart
  const visibleItems = useMemo(() => {
  return dishware.filter((item) => {
    // 1. Force everything to numbers to prevent string-math errors
    const totalAvailable = Number(item.qtyAvailableForDates ?? 0);
    const inCartQty = Number(items[item.id] || 0);
    
    // 2. Calculate what's left
    const remaining = totalAvailable - inCartQty;

    // 3. Logic: Only show if there is actually stock left AND it's not in the cart at max capacity
    // This catches items that are 0 from the start AND items that become 0 via the cart.
    return remaining > 0;
  });
}, [dishware, items]);

  const totalPages = Math.ceil(visibleItems.length / unitsPerPage);
  const totalItemsCount = Object.entries(items).filter(([, qty]) => qty > 0).length;

  // 3. DATA FETCHING
  const fetchDishware = useCallback(async () => {
    if (!startDate || !endDate) return;

    const params = new URLSearchParams({
      startDate,
      endDate,
      ...(nameFilter.trim() && { q: nameFilter.trim() }),
      ...(categoryFilter && categoryFilter !== "All" && { category: categoryFilter }),
    });

    try {
      const res = await fetch(`/api/dishware/availability?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setDishware(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch error:", error);
      setDishware([]);
    }
  }, [startDate, endDate, nameFilter, categoryFilter]);

  // Sync dates to store and fetch data on mount or param change
  useEffect(() => {
    if (startDate && endDate) {
      setDates(startDate, endDate);
      fetchDishware();
    }
  }, [startDate, endDate, fetchDishware, setDates]);

  // Fetch cart thumbnails when items change
  useEffect(() => {
    const cartIds = Object.entries(items).filter(([, qty]) => qty > 0).map(([id]) => id);
    if (cartIds.length === 0) {
      setCartThumbnails([]);
      return;
    }

    fetch(`/api/dishware?ids=${cartIds.join(",")}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setCartThumbnails(data.map((d) => ({
            id: d.id,
            name: d.name,
            primaryImageUrl: d.primaryImageUrl ?? null
          })));
        }
      })
      .catch(() => setCartThumbnails([]));
  }, [items]);

  // 4. PAGINATION LOGIC
  const startIndex = (currentPage - 1) * unitsPerPage;
  const currentUnits = visibleItems
    .slice(startIndex, startIndex + unitsPerPage)
    .map((dish) => (
      <InventoryItems 
        key={dish.id} 
        dish={dish}
        startDate={startDate}
        endDate={endDate}
      />
    ));

  return (
    <main 
      className="min-h-screen min-w-screen text-black flex flex-col"
      style={{ backgroundImage: `url("/blueutensils.svg")`, backgroundAttachment: 'fixed' }}
    >
      {/* Banner */}
      <div className="bg-secondary px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-white text-xs">Borrowing</p>
            <span className="text-white text-lg font-medium">
              {startDate && endDate ? formatDateRange(startDate, endDate) : "Select dates"}
            </span>
          </div>
          <Link href="/user/borrow/dates" className="hidden md:flex flex-row justify-center gap-2 text-white font-lexend text-[14px] underline pl-3 pr-1 py-2 mt-3 hover:no-underline">
            Change Dates
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 19 19" fill="none">
              <path d="M2.375 13.6562V16.625H5.34375L14.0996 7.86915L11.1308 4.9004L2.375 13.6562ZM16.3954 5.57332C16.4688 5.50008 16.527 5.41308 16.5668 5.31731C16.6065 5.22154 16.6269 5.11887 16.6269 5.01519C16.6269 4.91151 16.6065 4.80884 16.5668 4.71307C16.527 4.6173 16.4688 4.53031 16.3954 4.45707L14.5429 2.60457C14.4697 2.53117 14.3827 2.47295 14.2869 2.43322C14.1911 2.3935 14.0885 2.37305 13.9848 2.37305C13.8811 2.37305 13.7784 2.3935 13.6827 2.43322C13.5869 2.47295 13.4999 2.53117 13.4267 2.60457L11.9779 4.05331L14.9467 7.02207L16.3954 5.57332Z" fill="white"/>
            </svg>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2">
            {cartThumbnails.slice(0, 3).map((d) => (
              <Image
                key={d.id}
                src={d.primaryImageUrl || "/placeholder.png"}
                alt={d.name}
                width={32}
                height={32}
                unoptimized
                className="w-8 h-8 object-cover rounded border border-white/50"
              />
            ))}
            {totalItemsCount > 3 && (
              <span className="text-white font-bold text-sm bg-white/20 rounded-full w-8 h-8 flex items-center justify-center">+{totalItemsCount}</span>
            )}
          </div>
          <span className="hidden lg:flex text-white text-lg font-medium">{totalItemsCount} Item(s)</span>
          <button
              onClick={() => router.push('/user/borrow/confirm')}
              disabled={totalItemsCount === 0}
              className={`h-[50px] border-2 px-4 pt-1 font-display rounded-[10px] transition-colors ${
                totalItemsCount > 0 
                ? "bg-accent-1 border-primary shadow-[4px_4px_0_0_#08455A] text-black" 
                : "bg-gray-200 text-gray-500 border-gray-300 cursor-not-allowed"
              }`}
          >
              Confirm Borrow
          </button>
        </div>
      </div>

      {/* Search Section */}
      <div className="px-[5vw] py-[4vh]" >
        <div className="mb-8 mx-auto w-full text-center max-w-2xl">
          <h1 className="font-display text-5xl text-black mb-6">Search Dishware</h1>
          <div className="relative">
            <input
              className="w-full px-6 py-4 pr-14 rounded-full border-2 border-gray-800 bg-white text-lg shadow-[4px_4px_0_0_#08455A]"
              type="text"
              placeholder="Search dishware"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchDishware()}
            />
            <button 
              onClick={fetchDishware}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-accent-2 rounded-full flex items-center justify-center shadow-[1px_1px_0_2px_#9E510B]"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Item List */}
      <div className="flex flex-col mx-[8vw] mb-[4vh] gap-[2vh] min-h-[400px]">
        {currentUnits.length > 0 ? currentUnits : (
          <div className="text-center py-20 text-gray-500 font-medium">
            No items available for these dates or matching your search.
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-6 pb-10">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="flex flex-col items-center text-black disabled:text-gray-300 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-xs font-bold">PREV</span>
          </button>

          <div className="flex gap-2">
            {Array.from({ length: totalPages }, (_, i) => (
              <button 
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`w-8 h-8 rounded-lg font-bold transition-colors ${currentPage === i + 1 ? 'bg-black text-white' : 'hover:bg-gray-200 text-black'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="flex flex-col items-center text-black disabled:text-gray-300 group"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-xs font-bold">NEXT</span>
          </button>
        </div>
      )}
    </main>
  );
}