"use client";

import { useState, useEffect, useCallback } from "react";
import BorrowCard, { BorrowRecord } from "@/components/BorrowsCard";
import EditBorrowPopup from "@/components/EditBorrowPopup"
import bg from "./Green_Utensils.svg";
import { useRouter, useSearchParams } from "next/navigation";

// --- UPDATED TYPES ---
type ApiBorrowItem = {
  id: string;
  qtyRequested: number;
  dishware?: { id?: string; name?: string; primaryImageUrl?: string } | null;
};

type ApiBorrow = {
  id: string;
  pickupAt: string;
  returnDueAt: string;
  status: string;
  notes?: string;
  cleanNotes?: string;   // Added from DB
  damagedNotes?: string; // Added from DB
  user?: { name?: string; email?: string; phone?: string };
  items: ApiBorrowItem[];
};

export default function TrackBorrowsCardsSection() {
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  
  const [borrowStartDate, setBorrowStartDate] = useState("");
  const [borrowEndDate, setBorrowEndDate] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showPast, setShowPast] = useState(false);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;
  const numberOfPages = Array.from({ length: totalPages }, (_, i) => i + 1);

  const [editingBorrow, setEditingBorrow] = useState<BorrowRecord | null>(null);
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState<string>(() => {
    return searchParams.get("borrowerName") || "";
  });

  const fetchBorrows = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.append("page", currentPage.toString());
      params.append("limit", itemsPerPage.toString());

      if (searchTerm) params.append("borrowerName", searchTerm);
      if (borrowStartDate) params.append("borrowStartDate", borrowStartDate);
      if (borrowEndDate) params.append("borrowEndDate", borrowEndDate);
      if (showCurrent) params.append("currentBorrows", "true");
      if (showPast) params.append("pastBorrows", "true");
      params.append("sortOrder", sortOrder);

      const res = await fetch(`/api/borrows?${params.toString()}`);
      const responseData = await res.json();

      const data = Array.isArray(responseData) ? responseData : responseData.borrows;
      const totalP = responseData.totalPages || 1;
      setTotalPages(totalP);

      const formatted: BorrowRecord[] = data.map((b: ApiBorrow) => ({
        id: b.id,
        borrowerName: b.user?.name ?? "Unknown",
        status: b.status as BorrowRecord["status"],        
        borrowedDateText: new Date(b.pickupAt).toLocaleDateString(),
        returnedDateText: b.returnDueAt ? new Date(b.returnDueAt).toLocaleDateString() : "N/A",
        email: b.user?.email ?? "",
        phone: b.user?.phone ?? "",
        items: b.items.map((i: ApiBorrowItem) => ({
          id: i.id,
          dishwareId: i.dishware?.id ?? "",
          name: i.dishware?.name ?? "Unknown Item",
          qty: i.qtyRequested,
          imageUrl: i.dishware?.primaryImageUrl 
        })),
        purpose: b.notes ?? "—",
        // --- ADDED MAPPINGS ---
        cleanNotes: b.cleanNotes ?? "—",
        damagedNotes: b.damagedNotes ?? "—",
        adminNotes: "", // Placeholder if still needed
      }));

      setBorrows(formatted);
    } catch (err) {
      console.error("Fetch borrows failed:", err);
    }
  }, [currentPage, itemsPerPage, searchTerm, borrowStartDate, borrowEndDate, showCurrent, showPast, sortOrder]);

  useEffect(() => {
    fetchBorrows();
  }, [fetchBorrows]);

  const handleFilterChange = <T,>(setter: React.Dispatch<React.SetStateAction<T>>, value: T) => {
    setter(value);
    setCurrentPage(1);
  };

  function toggleSort() {
    setCurrentPage(1);
    setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
  }

  async function handleSearch(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setCurrentPage(1);
    fetchBorrows();
  }

  return (
    <div
      className="min-h-screen w-screen overflow-x-hidden flex bg-cover bg-center items-center justify-center flex-col"
      style={{ backgroundImage: `url(${bg.src})` }}
    >
      <div className="flex flex-col w-full px-4 sm:w-[85vw] sm:px-0">
        <h1 className="text-h1 text-black mt-[2vh]">
          Track Borrows
        </h1>

        <div className="flex flex-col sm:flex-row sm:justify-between w-full sm:mt-[-2vh] mb-[2vh] text-black sm:items-end gap-3 sm:gap-0">
          <form onSubmit={handleSearch} className="flex flex-row gap-2 sm:gap-[1vw] items-center">
            <div className="border-2 border-s-black rounded-md px-4 py-2 flex gap-2 h-[6vh] flex-1 sm:flex-none sm:w-[20vw] bg-white">
              <input
                type="text"
                className="border-none focus:outline-none w-full sm:w-[90%] text-gray-40"
                placeholder="Borrower Name"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
                <path d="M9.5 16C7.68333 16 6.146 15.3707 4.888 14.112C3.63 12.8533 3.00067 11.316 3 9.5C2.99933 7.684 3.62867 6.14667 4.888 4.888C6.14733 3.62933 7.68467 3 9.5 3C11.3153 3 12.853 3.62933 14.113 4.888C15.373 6.14667 16.002 7.684 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L20.3 18.9C20.4833 19.0833 20.575 19.3167 20.575 19.6C20.575 19.8833 20.4833 20.1167 20.3 20.3C20.1167 20.4833 19.8833 20.575 19.6 20.575C19.3167 20.575 19.0833 20.4833 18.9 20.3L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16ZM9.5 14C10.75 14 11.8127 13.5627 12.688 12.688C13.5633 11.8133 14.0007 10.7507 14 9.5C13.9993 8.24933 13.562 7.187 12.688 6.313C11.814 5.439 10.7513 5.00133 9.5 5C8.24867 4.99867 7.18633 5.43633 6.313 6.313C5.43967 7.18967 5.002 8.252 5 9.5C4.998 10.748 5.43567 11.8107 6.313 12.688C7.19033 13.5653 8.25267 14.0027 9.5 14Z" fill="black"/>
              </svg>
            </div>
            <button
              type="submit"
              className="flex items-center justify-center bg-secondary text-white text-btn rounded-md border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-4 sm:w-[10vw] h-[6vh] mb-[0.5vh] cursor-pointer hover:bg-primary transition-colors duration-300 shrink-0"
            >
              Search
            </button>
          </form>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-[2vw] font-sans text-ink-600">
            <div className="flex flex-col gap-[0.5vh]">
              <label className="font-[0.5rem] mb-[-0.1vh]">Borrow Date Range</label>
              <div className="flex gap-2 items-center">
                <input
                  type="date"
                  className="border-2 border-s-black rounded-md px-2 sm:px-3 py-2 h-[6vh] flex-1 min-w-0 sm:flex-none"
                  value={borrowStartDate}
                  onChange={(e) => handleFilterChange(setBorrowStartDate, e.target.value)}
                />
                <p className="shrink-0">to</p>
                <input
                  type="date"
                  className="border-2 border-s-black rounded-md px-2 sm:px-3 py-2 h-[6vh] flex-1 min-w-0 sm:flex-none"
                  value={borrowEndDate}
                  min={borrowStartDate}
                  onChange={(e) => handleFilterChange(setBorrowEndDate, e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="font-[0.5rem] mb-[-0.1vh]">Show</label>
              <div>
                <input
                  type="checkbox"
                  checked={showCurrent}
                  onChange={() => handleFilterChange(setShowCurrent, !showCurrent)}
                />
                <span> Current Borrows</span>
              </div>
              <div>
                <input
                  type="checkbox"
                  checked={showPast}
                  onChange={() => handleFilterChange(setShowPast, !showPast)}
                />
                <span> Past Borrows</span>
              </div>
            </div>

            <div className="flex flex-col gap-[0.5vh]">
              <label className="font-[0.5rem] mb-[-0.1vh]">Sort</label>
              <button
                onClick={toggleSort}
                className="border-2 border-s-black bg-white rounded-md px-4 py-2 flex items-center justify-between h-[6vh] w-full sm:w-[11vw]"
              >
                {sortOrder === "desc" ? "Most Recent" : "Oldest"}
                <svg
                  className={`transition-transform shrink-0 ml-2 ${sortOrder === "asc" ? "rotate-180" : ""}`}
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                >
                  <path d="M8 12L2 4h12L8 12z" fill="black" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col px-4 sm:px-0 sm:w-[85vw] mb-[4vh] gap-[2.2vh]">
        {borrows.map((b) => (
            <BorrowCard
                key={b.id}
                borrow={b}
                onEdit={(borrow) => setEditingBorrow(borrow)}
            />
        ))}

        {editingBorrow && (
            <EditBorrowPopup
                borrow={editingBorrow}
                onClose={() => setEditingBorrow(null)}
                onSaved={fetchBorrows}
            />
        )}
      </div>

      <div className="font-sans mb-[2vh] px-4 sm:px-0">
        <div className="flex items-center justify-center gap-2 sm:gap-4 text-lg flex-wrap">
          <button
            className="disabled:opacity-30 cursor-pointer font-bold hover:text-secondary transition-colors"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            &lt; Previous
          </button>

          <div className="flex items-center gap-1 sm:gap-3 flex-wrap justify-center">
            {numberOfPages.map((page) => (
              <button
                key={page}
                className={`px-3 py-2 sm:px-4 rounded-md transition-all ${
                  currentPage === page
                    ? "bg-black text-white scale-110 shadow-md"
                    : "text-black hover:bg-gray-200"
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            className="disabled:opacity-30 cursor-pointer font-bold hover:text-secondary transition-colors"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next &gt;
          </button>
        </div>
      </div>
    </div>
  );
}