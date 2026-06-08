"use client";


import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import InventoryItems from "./inventory/InventoryItems";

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
  const fetchCategories = useCallback(async () => {
    const res = await fetch('/api/dishware');
    const data = await res.json() as Array<Record<string, unknown>>;
    const uniqueCategories = [...new Set(data.map((item: Record<string, unknown>) => item.category).filter(Boolean))];
    setCategories(uniqueCategories as string[]);
  }, []);

  const fetchMaterials = useCallback(async () => {
    const res = await fetch('/api/dishware');
    const data = await res.json() as Array<Record<string, unknown>>;
    const uniqueMaterials = [
      ...new Set(
        data
          .map((item: Record<string, unknown>) => item.material)
          .flat()
          .filter(Boolean)
      ),
    ];
    setMaterialsList(uniqueMaterials as string[]);
  }, []);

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
  }, [nameFilter, categoryFilter, amountAvailable, materials, unitsPerPage]);

  useEffect(() => {
    const initializeFilters = async () => {
      await fetchCategories();
      await fetchMaterials();
      
      // Apply filters from query parameters
      const category = searchParams.get("category");
      if (category) {
        setCategoryFilter(category);
      } else {
        // Fetch with no filters if no query params
        fetchDishware();
      }
    };
    
    initializeFilters();
    // Intentionally omit fetchDishware: identity changes on every filter edit; this effect should only follow URL/searchParams.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, fetchCategories, fetchMaterials]);

  useEffect(() => {
    if (categoryFilter) {
      fetchDishware();
    }
  }, [nameFilter, categoryFilter, amountAvailable, materials, fetchDishware]);

  const startIndex = (currentPage - 1) * unitsPerPage;
  
    const currentUnits = dishware
        .slice(startIndex, startIndex + unitsPerPage)
        .map((dish: Record<string, unknown>) => (
          <InventoryItems key={dish.id as string} dish={dish as Record<string, unknown> & { id: string; name: string; category: string; qtyTotal: number; qtyBorrowed: number }} />
        ));

    const searchByName = async () => {
      const params = new URLSearchParams();
    
      if (nameFilter) {
        params.append("name", nameFilter);
      }
    
      const res = await fetch(`/api/dishware?${params.toString()}`);
      const data = await res.json();
    
      setDishware(data);
      setTotalPages(Math.ceil(data.length / unitsPerPage));
    };

  return (
    <div
      className="min-h-screen min-w-screen overflow-x-hidden text-black flex flex-col"
      style={{ backgroundImage: `url("/blueutensils.svg")`, backgroundAttachment: "fixed" }}
    >
      <div className="flex flex-col w-full px-4 pt-10 pb-8 sm:mx-auto sm:w-[85vw] sm:px-0 md:pt-12">
        <h1 className="text-h1 text-black">Track Inventory</h1>
        <div className="flex flex-col gap-4 lg:flex-row lg:justify-between lg:items-end font-sans mb-8">
          <div className="flex flex-wrap gap-4 items-end flex-1 min-w-0">

            {/* Search bar */}
            <div className="border-2 border-s-black rounded-md px-4 py-2 flex gap-2 h-12 w-full bg-white sm:w-[20vw] sm:h-[6vh]">
              <input
                className="border-none focus:outline-none w-[90%] text-gray-40"
                type="text"
                placeholder="Search by name"
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    searchByName();
                  }
                }}
              />
              <button
                type="button"
                onClick={searchByName}
                className="cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M9.5 16C7.68333 16 6.146 15.3707 4.888 14.112C3.63 12.8533 3.00067 11.316 3 9.5C2.99933 7.684 3.62867 6.14667 4.888 4.888C6.14733 3.62933 7.68467 3 9.5 3C11.3153 3 12.853 3.62933 14.113 4.888C15.373 6.14667 16.002 7.684 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L20.3 18.9C20.4833 19.0833 20.575 19.3167 20.575 19.6C20.575 19.8833 20.4833 20.1167 20.3 20.3C20.1167 20.4833 19.8833 20.575 19.6 20.575C19.3167 20.575 19.0833 20.4833 18.9 20.3L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16ZM9.5 14C10.75 14 11.8127 13.5627 12.688 12.688C13.5633 11.8133 14.0007 10.7507 14 9.5C13.9993 8.24933 13.562 7.187 12.688 6.313C11.814 5.439 10.7513 5.00133 9.5 5C8.24867 4.99867 7.18633 5.43633 6.313 6.313C5.43967 7.18967 5.002 8.252 5 9.5C4.998 10.748 5.43567 11.8107 6.313 12.688C7.19033 13.5653 8.25267 14.0027 9.5 14Z" fill="black"/>
                </svg>
              </button>
            </div>

            {/* Item Type */}
            <div className="flex flex-col w-full sm:w-auto">
              <label className="text-help" htmlFor="item-type">Item Type</label>
              <div className="border-2 border-s-black rounded-md px-4 py-2 flex h-12 w-full sm:w-[10vw] sm:h-[6vh] justify-between items-center relative overflow-hidden bg-white">
                <select
                  id="item-type"
                  className="appearance-none w-full bg-transparent cursor-pointer pr-6 border-none focus:outline-none text-black"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">All</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" className="absolute right-4 pointer-events-none">
                  <path d="M19 9L12 16L5 9" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>

            {/* Amount Available */}
            <div className="flex flex-col w-full sm:w-auto">
              <label className="text-help" htmlFor="amount">Amount Available</label>
              <div className="border-2 border-s-black rounded-md px-4 py-2 flex h-12 w-full bg-white sm:w-[12vw] sm:h-[6vh]">
                <button 
                  className="text-2xl font-bold leading-none hover:text-[#143A4A]"
                  onClick={() => setAmountAvailable((prev) => String(Math.max(0, (parseInt(prev) || 0) - 1)))}
                >
                  -
                </button>
                <input
                  className="mx-4 w-[75%] appearance-none text-center border-none outline-none bg-transparent focus:ring-0 focus:outline-none"
                  type="number"
                  min="0"
                  placeholder="Any"
                  value={amountAvailable}
                  onChange={(e) => setAmountAvailable(e.target.value)}
                  // This disables the spinners in most modern browsers
                  style={{ MozAppearance: 'textfield' }}
                />
                <button 
                  className="text-2xl font-bold leading-none hover:text-[#143A4A]"
                  onClick={() => setAmountAvailable((prev) => String((parseInt(prev) || 0) + 1))}
                >
                  +
                </button>
              </div>
            </div>

            {/* Material */}
            <div className="flex flex-col w-full sm:w-auto">
              <label
                className="text-help"
                htmlFor="material"
              >
                Material
              </label>
              <div className="inline-flex flex-wrap items-center border-2 border-s-black rounded-md px-4 py-3 min-h-12 bg-white sm:h-[6vh] shadow-none w-full sm:w-fit">
                {/* Placeholder when empty */}
                {materials.length === 0 && (
                  <span className="text-gray-400 pointer-events-none mr-2">
                    Add tags
                  </span>
                )}

                {/* Selected materials as pills */}
                {materials.map((material) => (
                  <div
                    key={material}
                    className="flex items-center border-1 border-gray-400 rounded-md px-2 py-1 mr-1 whitespace-nowrap"
                  >
                    <span className="mr-1 font-medium">{material}</span>
                    <button
                      className="font-bold text-lg leading-none hover:text-red-500"
                      onClick={() =>
                        setMaterials((prev) => prev.filter((m) => m !== material))
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}

                {/* Visible "+" with invisible select overlaid — prevents select from sizing to option text */}
                <div className="relative flex items-center justify-center w-6 h-6 shrink-0">
                  <span className="text-xl font-bold leading-none pointer-events-none select-none">+</span>
                  <select
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    value=""
                    onChange={(e) => {
                      const selected = e.target.value;
                      const normalized = selected.toLowerCase();
                      const exists = materials.some(
                        (m) => m.trim().toLowerCase() === normalized
                      );
                      if (!exists) {
                        setMaterials((prev) => [...prev, selected]);
                      }
                    }}
                  >
                    <option value="" disabled>+</option>
                    {materialsList
                      .filter((m) => !materials.includes(m))
                      .map((material) => (
                        <option key={material} value={material}>
                          {material}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <button
              className="flex w-full sm:w-auto shrink-0 items-center justify-center bg-neutral-dark text-btn text-white rounded-md border-[2px] border-black min-h-12 px-6 lg:w-[8vw] lg:h-[6vh] lg:px-0 cursor-pointer hover:bg-[#1f2628] hover:border-[#1f2628] transition-colors duration-200"
              onClick={fetchDishware}
            >
              Apply
            </button>
          </div>

          <button
            className="flex w-full lg:w-[13vw] shrink-0 items-center justify-center bg-secondary text-white text-btn rounded-md border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] min-h-12 px-6 lg:h-[6.5vh] lg:px-0 cursor-pointer"
            onClick={() => router.push("/admin/inventory/add")}
          >
            Add Items
          </button>
        </div>

      {/* Inventory items table */}
      <div>
        {currentUnits}
      </div>

      {/* pagination */}
      <div className="font-sans">
        <div className="flex items-start justify-center gap-4 text-lg select-none">
          <button 
            className="flex flex-col items-center gap-1 text-black hover:underline disabled:text-gray-300 py-[0.6vh]"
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
      </div>
    </div>
  );
}