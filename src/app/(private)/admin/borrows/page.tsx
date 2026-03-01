"use client";

import { useState } from "react";
import BorrowCard, { BorrowRecord } from "@/components/BorrowsCard";
import bg from "./Green_Utensils.svg";

const mockBorrows: BorrowRecord[] = [
   {
    id: "b1", borrowerName: "Jane Doe", 
    status: "Current", 
    borrowedDateText: "Oct 1, 2025", 
    returnedDateText: "N/A", 
    email: "example@email.com", 
    phone: "(123) 465 - 7890", 
    items: [ { id: "i1", name: "Ceramic Plates", qty: 10 }, 
        { id: "i2", name: "5 Gallon Beverage Dispenser", qty: 1 }, 
        { id: "i3", name: "Ceramic Plates", qty: 10 }, ], 
        purpose: "Birthday party", adminNotes: "None", 
    },
   {
    id: "b2",
    borrowerName: "Jane Doe",
    status: "Current",
    borrowedDateText: "Oct 1, 2025",
    returnedDateText: "N/A",
    email: "example@email.com",
    phone: "(123) 465 - 7890",
    items: [
      { id: "i1", name: "Ceramic Plates", qty: 10 },
      { id: "i2", name: "5 Gallon Beverage Dispenser", qty: 1 },
    ],
    purpose: "Birthday party",
    adminNotes: "None",
  },
   {
    id: "b3",
    borrowerName: "Jane Doe",
    status: "Current",
    borrowedDateText: "Oct 1, 2025",
    returnedDateText: "N/A",
    email: "example@email.com",
    phone: "(123) 465 - 7890",
    items: [
      { id: "i1", name: "Ceramic Plates", qty: 10 },
      { id: "i2", name: "5 Gallon Beverage Dispenser", qty: 1 },
    ],
    purpose: "Birthday party",
    adminNotes: "None",
  },
];

export default function TrackBorrowsCardsSection() {
  const [editing, setEditing] = useState<BorrowRecord | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 5; // Example total pages
  const numberOfPages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="min-h-screen w-screen flex bg-cover bg-center items-center justify-center flex-col"
    style={{ backgroundImage: `url(${bg.src})` }}>
      <div className="flex flex-col w-[85vw]">
        <h1 className="font-display text-h1 leading-normal text-black mt-[2vh]">
          Track Borrows
        </h1>
        <div className="flex flex-row justify-between w-[85vw] mt-[-2vh] mb-[2vh] text-black items-end">
          <div className="flex flex-row gap-[1vw] items-center">
            <div className="border-2 border-s-black rounded-md pr-2 py-2 flex h-[6vh] w-[20vw] click:ursor-pointer">
              <input type="text" className="border-none focus:outline-none w-[90%] text-gray-400" placeholder="Borrow name or item" />
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M9.5 16C7.68333 16 6.146 15.3707 4.888 14.112C3.63 12.8533 3.00067 11.316 3 9.5C2.99933 7.684 3.62867 6.14667 4.888 4.888C6.14733 3.62933 7.68467 3 9.5 3C11.3153 3 12.853 3.62933 14.113 4.888C15.373 6.14667 16.002 7.684 16 9.5C16 10.2333 15.8833 10.925 15.65 11.575C15.4167 12.225 15.1 12.8 14.7 13.3L20.3 18.9C20.4833 19.0833 20.575 19.3167 20.575 19.6C20.575 19.8833 20.4833 20.1167 20.3 20.3C20.1167 20.4833 19.8833 20.575 19.6 20.575C19.3167 20.575 19.0833 20.4833 18.9 20.3L13.3 14.7C12.8 15.1 12.225 15.4167 11.575 15.65C10.925 15.8833 10.2333 16 9.5 16ZM9.5 14C10.75 14 11.8127 13.5627 12.688 12.688C13.5633 11.8133 14.0007 10.7507 14 9.5C13.9993 8.24933 13.562 7.187 12.688 6.313C11.814 5.439 10.7513 5.00133 9.5 5C8.24867 4.99867 7.18633 5.43633 6.313 6.313C5.43967 7.18967 5.002 8.252 5 9.5C4.998 10.748 5.43567 11.8107 6.313 12.688C7.19033 13.5653 8.25267 14.0027 9.5 14Z" fill="black"/>
              </svg>
            </div>
          <button 
            className="bg-secondary text-white font-display text-btn rounded-md border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] pt-[0.7vh] w-[10vw] h-[6vh] mb-[0.5vh] cursor-pointer"
          >
            Search
          </button>
          </div>
          <div className="flex flex-row gap-[2vw] font-sans text-ink-600">
            <div className="flex flex-col gap-[0.5vh]">
              <label className="font-[0.5rem] mb-[-0.1vh]" htmlFor="date-borrowed">Date Borrowed</label>
              <input type="text" id="date-borrowed" className="border-2 border-s-black rounded-md px-4 py-2 flex h-[6vh] w-[10vw]" placeholder="MM/DD/YYYY" />
            </div>
            <div className="flex flex-col">
              <label className="font-[0.5rem] mb-[-0.1vh]" htmlFor="date-borrowed">Show</label>
              <div>
                <input  className="rounded-sm color-black checked:bg-black checked:border-0" type="checkbox" />
                <span> Current Borrows</span>
              </div>
              <div>
                <input className="rounded-sm color-black checked:bg-black checked:border-0"type="checkbox" />
                <span> Past Borrows</span>
              </div>
            </div>
            <div className="flex flex-col gap-[0.5vh]">
              <label className="font-[0.5rem] mb-[-0.1vh]" htmlFor="date-filtered">Filtered</label>
              <input type="text" id="date-filtered" className="border-2 border-s-black rounded-md px-4 py-2 flex h-[6vh] w-[10vw]" placeholder="Most Recent" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col mx-[8vw] mb-[4vh] gap-[2.2vh] w-full">
        {mockBorrows.map((b) => (
          <BorrowCard key={b.id} borrow={b} onEdit={(x) => setEditing(x)} />
        ))}
      </div>

      {/* pagination */}
      <div className="font-sans mb-[2vh]">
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

    </div>
  );
}