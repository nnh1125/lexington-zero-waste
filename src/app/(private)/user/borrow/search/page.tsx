"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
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

function formatDateRange(start: string, end: string): string {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  try {
    const [sy, sm, sd] = start.split("-").map(Number);
    const [ey, em, ed] = end.split("-").map(Number);
    return `${months[sm - 1] || ""} ${sd}, ${sy} - ${months[em - 1] || ""} ${ed}, ${ey}`;
  } catch {
    return "Select dates";
  }
}

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const items = useBorrowCart((s) => s.items);
  const setDates = useBorrowCart((s) => s.setDates);
  const totalItems = Object.entries(items).filter(([, qty]) => qty > 0).length;
  const cartItemIds = Object.entries(items)
    .filter(([, qty]) => qty > 0)
    .map(([id]) => id);

  const [cartThumbnails, setCartThumbnails] = useState<{ id: string; name: string; primaryImageUrl: string | null }[]>([]);
  const unitsPerPage = 5;
  const [nameFilter, setNameFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [amountAvailable, setAmountAvailable] = useState("");
  const [dishware, setDishware] = useState<Record<string, unknown>[]>([]);
  const [materials, setMaterials] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [materialsList, setMaterialsList] = useState<string[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [startDate, setStartDate] = useState(searchParams.get("start") || "");
  const [endDate, setEndDate] = useState(searchParams.get("end") || "");

const fetchCategories = async () => {
    try {
      const res = await fetch('/api/dishware');
      console.log(searchParams.get("start"));
      console.log(searchParams.get("end"));
      
      // Check if response is ok
      if (!res.ok) {
        console.error('Failed to fetch categories:', res.status);
        return;
      }
      
      const data = await res.json() as Array<Record<string, unknown>>;
      
      // Verify data is an array
      if (!Array.isArray(data)) {
        console.error('Expected array but got:', typeof data, data);
        return;
      }
      
      const uniqueCategories = [...new Set(data.map((item: Record<string, unknown>) => item.category).filter(Boolean))];
      setCategories(uniqueCategories as string[]);
    } catch (error) {
      console.error('Error in fetchCategories:', error);
    }
  };

  const fetchMaterials = async () => {
    try {
      const res = await fetch('/api/dishware');
      
      // Check if response is ok
      if (!res.ok) {
        console.error('Failed to fetch materials:', res.status);
        return;
      }
      
      const data = await res.json() as Array<Record<string, unknown>>;
      
      // Verify data is an array
      if (!Array.isArray(data)) {
        console.error('Expected array but got:', typeof data, data);
        return;
      }
      
      const uniqueMaterials = [
        ...new Set(
          data
            .map((item: Record<string, unknown>) => item.material)
            .flat()
            .filter(Boolean)
        ),
      ];
      setMaterialsList(uniqueMaterials as string[]);
    } catch (error) {
      console.error('Error in fetchMaterials:', error);
    }
  };
  // Sync dates from URL to cart
  useEffect(() => {
    const start = searchParams.get("start");
    const end = searchParams.get("end");
    if (start && end) setDates(start, end);
  }, [searchParams, setDates]);

  // Fetch cart items for thumbnails (only when cart has items with qty > 0)
  useEffect(() => {
    if (cartItemIds.length === 0) {
      setCartThumbnails([]);
      return;
    }
    fetch(`/api/dishware?ids=${cartItemIds.join(",")}`)
      .then((r) => r.json())
      .then((data) => setCartThumbnails(Array.isArray(data) ? data.map((d: Record<string, unknown>) => ({ id: d.id as string, name: d.name as string, primaryImageUrl: (d.primaryImageUrl as string | null) ?? null })) : []))
      .catch(() => setCartThumbnails([]));
  }, [cartItemIds.join(",")]);

  // an array of buttons for page selection
  const numberOfPages = Array.from({ length: totalPages || 1 }, (_, index) => index + 1);

  const fetchDishware = useCallback(async () => {
    const params = new URLSearchParams();
    const start = searchParams.get("start");
    const end = searchParams.get("end");
    if (!start || !end) return;

    params.set("startDate", start);
    params.set("endDate", end);
    if (nameFilter.trim()) params.set("q", nameFilter.trim());
    if (categoryFilter && categoryFilter !== "All") params.set("category", categoryFilter);
    if (amountAvailable) params.set("amountAvailable", amountAvailable);
    if (materials.length > 0) params.set("material", materials[0]);

    const url = `/api/dishware/availability?${params.toString()}`;
    const res = await fetch(url);
    const data = await res.json() as Array<Record<string, unknown>>;
    console.log(data);
    setDishware(data);
    setTotalPages(Math.ceil(data.length / unitsPerPage));
    console.log("total pages:", Math.ceil(data.length / unitsPerPage));
  }, [nameFilter, categoryFilter, amountAvailable, materials, searchParams]);

    useEffect(() => {
    const initializeFilters = async () => {
        await fetchCategories();
        await fetchMaterials();
        
        // Apply filters from query parameters
        const category = searchParams.get("category");
        if (category) {
        setCategoryFilter(category);
        }
    };
    
    initializeFilters();
    }, [searchParams]);

    useEffect(() => {
      const start = searchParams.get("start");
      const end = searchParams.get("end");
      if (start && end) fetchDishware();
    }, [searchParams, fetchDishware]); 
  const startIndex = (currentPage - 1) * unitsPerPage;

  const currentUnits = ((Array.isArray(dishware) ? dishware : []) as DishItem[])
    .slice(startIndex, startIndex + unitsPerPage)
    .map((dish) => (
      <InventoryItems 
        key={dish.id} 
        dish={dish}
        startDate={searchParams.get("start")}
        endDate={searchParams.get("end")}
      />
    ));
  
  const parseDates = (start: string, end: string) => {
    if (!start || !end) return "Select Dates";
    
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return "Invalid Dates";
    }
    
    const startText = startDate.toLocaleDateString('en-US', options);
    const endText = endDate.toLocaleDateString('en-US', options);
    const sameYear = startDate.getFullYear() === endDate.getFullYear();
    
    if (sameYear) {
      return `${startText} - ${endText}, ${startDate.getFullYear()}`;
    } else {
      return `${startText}, ${startDate.getFullYear()} - ${endText}, ${endDate.getFullYear()}`;
    }
  }
  
  return (
    <main className="min-h-screen min-w-screen text-black flex flex-col"
    style={{ backgroundImage: `url(${"/blueutensils.svg"})` }}>
      {/* Green Banner */}
      <div className="bg-secondary px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div>
            <p className="text-white text-xs">Borrowing</p>
            <span className="text-white text-lg font-medium">
              {searchParams.get("start") && searchParams.get("end")
                ? formatDateRange(searchParams.get("start")!, searchParams.get("end")!)
                : "Select dates"}
            </span>
          </div>
          <div className="flex flex-row justify-items-center gap-1">
              <Link href="/user/borrow/dates" className="text-white font-lexend text-[14px] underline pl-3 pr-1 py-2 mt-3 hover:no-underline">Change Dates</Link>
              <svg className="mt-5" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 19 19" fill="none">
                  <path d="M2.375 13.6562V16.625H5.34375L14.0996 7.86915L11.1308 4.9004L2.375 13.6562ZM16.3954 5.57332C16.4688 5.50008 16.527 5.41308 16.5668 5.31731C16.6065 5.22154 16.6269 5.11887 16.6269 5.01519C16.6269 4.91151 16.6065 4.80884 16.5668 4.71307C16.527 4.6173 16.4688 4.53031 16.3954 4.45707L14.5429 2.60457C14.4697 2.53117 14.3827 2.47295 14.2869 2.43322C14.1911 2.3935 14.0885 2.37305 13.9848 2.37305C13.8811 2.37305 13.7784 2.3935 13.6827 2.43322C13.5869 2.47295 13.4999 2.53117 13.4267 2.60457L11.9779 4.05331L14.9467 7.02207L16.3954 5.57332Z" fill="white"/>
              </svg>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {/* Cart thumbnails - show item pictures when they have one; otherwise just the count */}
          {totalItems > 0 && (() => {
            const itemsWithPics = cartThumbnails.filter((d) => d.primaryImageUrl);
            if (itemsWithPics.length === 0) {
              return null; // No pictures: "N Items" text is the only indicator
            }
            return (
              <div className="flex items-center gap-2">
                {itemsWithPics.length > 3 ? (
                  <span className="text-white font-bold text-sm bg-white/20 rounded-full w-8 h-8 flex items-center justify-center">+{totalItems}</span>
                ) : (
                  itemsWithPics.slice(0, 3).map((d) => (
                    <img
                      key={d.id}
                      src={d.primaryImageUrl!}
                      alt={d.name}
                      className="w-8 h-8 object-cover rounded border border-white/50"
                    />
                  ))
                )}
              </div>
            );
          })()}
          <span className="text-white text-lg font-medium">{totalItems} Items</span>
          {/* <button
            className="bg-white text-secondary font-semibold px-4 py-2 rounded-full hover:bg-gray-100"
            onClick={() => router.push('/user/borrow/confirm')}
          >
            Confirm Borrow
          </button> */}
          <button
              onClick={() => router.push('/user/borrow/confirm')}
              className={`height-[50px] border-2 px-4 pt-3 pb-2 font-display rounded-[10px] border border-black transition-colors ${totalItems > 0 ? "bg-accent-1 border-primary shadow-[4px_4px_0_0_#08455A] text-black" : "bg-gray-200 text-black"}`}
          >
              Confirm Borrow
          </button>
        </div>
      </div>
      {/* Search bar */}
      <div className="px-[5vw] py-[4vh]" >
        <div className="mb-8 mx-auto mx-w-xl w-full text-center">
          <h1 className="font-display text-h1 text-black mb-6">Search Dishware</h1>
          <div className="relative w-full">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="relative w-1/2">

                <input
                  className="w-full px-6 py-4 pr-14 rounded-full border-2 border-gray-800 bg-white text-lg !shadow-[4px_4px_0_0_var(--primary)]"
                  type="text"
                  placeholder="Search dishware"
                  value={nameFilter}
                  onChange={(e) => setNameFilter(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      fetchDishware();
                    }
                  }}
                />
                <div className=" absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-accent-2 item-white rounded-full flex items-center justify-center shadow-[1px_1px_0_2px_#9E510B]"></div> 
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="25" 
                  height="25" 
                  viewBox="0 0 24 24" 
                  fill="none"
                  className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
                  onClick={fetchDishware}
                >
                  <path d="M9.5 16C7.68333 16 6.146 15.3707 4.888 14.112C3.63 12.8533 3.00067 11.316 3 9.5C2.99933 7.684 3.62867 6.14667 4.888 4.888C6.14733 3.62933 7.68467 3 9.5 3C11.3153 3 12.853 3.62933 14.113 4.888C15.373 6.14667 16.002 7.684 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L20.3 18.9C20.4833 19.0833 20.575 19.3167 20.575 19.6C20.575 19.8833 20.4833 20.1167 20.3 20.3C20.1167 20.4833 19.8833 20.575 19.6 20.575C19.3167 20.575 19.0833 20.4833 18.9 20.3L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16ZM9.5 14C10.75 14 11.8127 13.5627 12.688 12.688C13.5633 11.8133 14.0007 10.7507 14 9.5C13.9993 8.24933 13.562 7.187 12.688 6.313C11.814 5.439 10.7513 5.00133 9.5 5C8.24867 4.99867 7.18633 5.43633 6.313 6.313C5.43967 7.18967 5.002 8.252 5 9.5C4.998 10.748 5.43567 11.8107 6.313 12.688C7.19033 13.5653 8.25267 14.0027 9.5 14Z" fill="white"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
        </div>

      {/* Inventory items table */}
      <div className="flex flex-col mx-[8vw] mb-[4vh] gap-[0.5vh]">
        {currentUnits}
      </div>

      {/* pagination */}
      <div className="font-sans mb-[2vh] mt-[-3vh]">
        <div className="flex items-start justify-center gap-4 text-lg select-none">
          <button 
            className="flex flex-col items-center gap-1 text-gray-400 hover:text-black disabled:text-gray-300 py-[0.6vh]" 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Previous</span>
          </button>

          <div className="flex items-center gap-3">
            {numberOfPages.map((page) => (
              <button 
                key={page}
                className={`px-3 py-1 rounded-md ${currentPage === page ? 'bg-black text-white' : 'text-black hover:underline'}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
          </div>

          <button 
            className="flex flex-col items-center gap-1 text-black hover:underline disabled:text-gray-300 py-[0.6vh]"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
            <span className="font-medium">Next</span>
          </button>
        </div>
      </div>
    </main>
  );
}