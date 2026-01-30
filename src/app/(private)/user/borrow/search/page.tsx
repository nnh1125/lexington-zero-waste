"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import InventoryItems from "./InventoryItems";

export default function Page() {
  const router = useRouter();
  const searchParams = useSearchParams();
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
//   const fetchCategories = async () => {
//   const res = await fetch('/api/dishware');
//   const data = await res.json() as Array<Record<string, unknown>>;
//   // Get unique categories
//   const uniqueCategories = [...new Set(data.map((item: Record<string, unknown>) => item.category).filter(Boolean))];
//   setCategories(uniqueCategories as string[]);
// };

const fetchCategories = async () => {
    try {
      const res = await fetch('/api/dishware');
      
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
  // an array of buttons for page selection
  const numberOfPages = Array.from({ length: totalPages || 1 }, (_, index) => index + 1);

  const fetchDishware = useCallback(async () => {
    const params = new URLSearchParams();

    if (nameFilter) params.append("name", nameFilter);
    if (categoryFilter && categoryFilter !== "All") params.append("category", categoryFilter);
    if (amountAvailable) params.append("amountAvailable", amountAvailable);
    if (materials.length > 0) params.append("material", materials[0]);

    const url = "/api/dishware" + (params.toString() ? `?${params}` : "");

    const res = await fetch(url);
    const data = await res.json() as Array<Record<string, unknown>>;
    setDishware(data);
    setTotalPages(Math.ceil(data.length / unitsPerPage));
    console.log("total pages:", Math.ceil(data.length / unitsPerPage));
  }, [nameFilter, categoryFilter, amountAvailable, materials, unitsPerPage]);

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
      // Only fetch on initial load
      fetchDishware();
    }, []); 
  const startIndex = (currentPage - 1) * unitsPerPage;
  
    const currentUnits = dishware
        .slice(startIndex, startIndex + unitsPerPage)
        .map((dish: Record<string, unknown>) => (
          <InventoryItems key={dish.id as string} dish={dish as Record<string, unknown> & { id: string; name: string; category: string; qtyTotal: number; qtyBorrowed: number }} />
        ));
  
  return (
    <main className="bg-white min-h-screen min-w-screen p-8 text-black flex flex-col px-[5vw] py-[4vh]]">
      {/* Green Banner */}
      <div className="bg-secondary px-8 py-4 flex items-center justify-between">
        <div className=" flex items-center gap-6">
          <div>
            <p className="text-white text-xs">Borrowing</p>
            <span className="text-white text-lg font-medium"> October 15 - October 22, 2025</span>
          </div>
          <button className="text-white text-sm underline flex items-center gap-1 self-end">Change Dates 
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
              <path d="m15 5 4 4"/>
            </svg>
          </button>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white text-lg font-medium">0 Items</span>
          <button
            className="bg-white text-teal-700 font-semibold px-4 py-2 rounded-full hover:bg-gray-100"
            onClick={() => router.push('/user/borrow/checkout')}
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
                  className="w-full px-6 py-4 pr-14 rounded-full border-2 border-gray-800 bg-white text-lg"
                  type="text"
                  placeholder="Plates"
                  value={nameFilter}
                  onChange={(e) => setNameFilter(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      fetchDishware();
                    }
                  }}
                />
                <div className=" absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-orange-500 item-white rounded-full flex items-center justify-center"></div> 
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="20" 
                  height="20" 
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
      <div>
        {currentUnits}
      </div>

      {/* pagination */}
      <div className="font-sans">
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