"use client";

import React from "react";
import Link from "next/link";

export type BorrowItem = {
  id: string;
  dishwareId: string;
  name: string;
  qty: number;
  imageUrl?: string;
};

export type BorrowRecord = {
  id: string;
  borrowerName: string;
  status: "approved" | "active" | "returned" | "completed";
  borrowedDateText: string;
  returnedDateText: string;
  email: string;
  phone: string;
  items: BorrowItem[];
  purpose: string;
  adminNotes: string;
  // --- NEW FIELDS ---
  returnIsClean: boolean;
  returnHasIssues: boolean;
  cleanNotes: string;
  damagedNotes: string;
};

type Props = {
  borrow: BorrowRecord;
  onEdit?: (borrow: BorrowRecord) => void;
};

export default function BorrowCard({ borrow, onEdit }: Props) {
  const pillStyles: Record<BorrowRecord["status"], string> = {
    active:    "bg-primary text-white",
    approved:  "bg-secondary text-white",
    returned:  "bg-accent-1 text-black",
    completed: "bg-accent-2 text-white",
  };
  const pill = pillStyles[borrow.status] ?? "bg-[#CCCECF] text-black";

  return (
    <div
      className="
        flex flex-col items-start
        mx-auto
        w-full sm:w-[85vw] min-h-[25vh]
        bg-white border border-black rounded-xl sm:rounded-[1vw]
        px-4 sm:px-[1.8vw] py-[2vh] gap-2 sm:gap-[0.6vw] box-border
      "
    >
      {/* TOP ROW */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between w-full gap-3 sm:gap-0">
        <div className="flex flex-col gap-1 sm:gap-[0.3vw]">
          <div className="flex flex-row items-center gap-2 sm:gap-[0.7vw] flex-wrap">
            <h2 className="font-display text-[28px] leading-none text-black">
              {borrow.borrowerName}
            </h2>
            <span className={`font-lexend text-[14px] px-3 sm:px-[1vw] py-[0.5vh] rounded-full ${pill}`}>
              {{ active: "Active", approved: "Approved", returned: "Returned", completed: "Completed" }[borrow.status]}
            </span>
          </div>

          <div className="flex flex-row gap-3 sm:gap-[0.9vw] font-lexend text-[14px] text-[#2C3538] flex-wrap">
            <p>Borrowed: <span className="font-normal">{borrow.borrowedDateText}</span></p>
            <p>Returned: <span className="font-normal">{borrow.returnedDateText}</span></p>
          </div>
        </div>

        {/* Email + Phone: side-by-side on mobile, separate items on desktop */}
        <div className="flex flex-row gap-6 sm:contents">
          <div className="flex flex-col items-start sm:items-center sm:mt-[0.1vw]">
            <p className="font-lexend text-[12px] text-[#666A6C] leading-none">Email (preferred)</p>
            <p className="font-lexend font-semibold text-[14px] text-black mt-[0.4vh] break-all">{borrow.email}</p>
          </div>

          <div className="flex flex-col items-start sm:items-center sm:mt-[0.1vh]">
            <p className="font-lexend text-[12px] text-[#666A6C] leading-none">Phone</p>
            <p className="font-lexend font-semibold text-[14px] text-black mt-[0.4vh]">{borrow.phone || '—'}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEdit?.(borrow)}
          className="self-start flex flex-row items-center gap-2 sm:gap-[0.5vw] border border-secondary text-secondary rounded-full px-4 sm:px-[1.1vw] py-[0.9vh] shadow-[2px_2px_0_0_#0B6B57] hover:bg-[#F3FAF8] transition-colors"
        >
          <span className="font-lexend font-normal text-[16px]">Edit</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C20.8027 6.94749 20.8762 6.8376 20.9264 6.71663C20.9766 6.59565 21.0024 6.46597 21.0024 6.335C21.0024 6.20403 20.9766 6.07435 20.9264 5.95338C20.8762 5.83241 20.8027 5.72252 20.71 5.63L18.37 3.29C18.2775 3.1973 18.1676 3.12375 18.0466 3.07357C17.9257 3.02339 17.796 2.99756 17.665 2.99756C17.534 2.99756 17.4043 3.02339 17.2834 3.07357C17.1624 3.12375 17.0525 3.1973 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z" fill="#037C57" />
          </svg>
        </button>
      </div>

      <div className="w-full h-[1px] bg-[#CCCECF] my-[1vh]" />

      {/* BOTTOM ROW */}
      <div className="flex flex-col sm:flex-row w-full flex-grow gap-3 sm:gap-0">
        {/* Left: items */}
        <div className="flex flex-col gap-3 sm:gap-[1vw] w-full sm:w-[48%] sm:pr-[2vw]">
          {borrow.items.map((it) => (
            <div key={it.id} className="flex flex-row items-center gap-3">
              <div className="w-8 h-8 min-w-[32px] min-h-[32px] rounded-[6px] border border-[#CCCECF] overflow-hidden bg-white shrink-0">
                <img src={it.imageUrl || "/ceramic_plates.png"} alt={it.name} className="w-full h-full object-cover" />
              </div>
              <Link
                href={`/admin/inventory/${it.dishwareId}/view`}
                className="font-lexend text-[18px] text-black hover:text-secondary hover:underline transition-all"
              >
                {it.name} <span className="text-[#666A6C]">x {it.qty}</span>
              </Link>
            </div>
          ))}
        </div>

        {/* Horizontal divider on mobile */}
        <div className="block sm:hidden w-full h-[1px] bg-[#CCCECF]" />
        {/* Vertical divider on desktop */}
        <div className="hidden sm:block w-[1px] bg-[#CCCECF]" />

        {/* Right: purpose + admin notes + clean/damage notes */}
        <div className="grid grid-cols-2 gap-x-4 sm:gap-x-[1.5vw] gap-y-3 sm:gap-y-[0.9vw] w-full sm:w-[52%] sm:pl-[1.5vw]">
          <div>
            <p className="font-lexend text-[12px] text-[#666A6C]">Purpose</p>
            <p className="font-lexend font-semibold text-[14px] text-black mt-1">{borrow.purpose || "—"}</p>
          </div>

          <div>
            <p className="font-lexend text-[12px] text-[#666A6C]">Admin notes</p>
            <p className="font-lexend font-semibold text-[14px] text-black mt-1">{borrow.adminNotes || "—"}</p>
          </div>

          <div>
            <p className="font-lexend text-[12px] text-[#666A6C]">Cleanliness Notes</p>
            <p className="font-lexend font-semibold text-[14px] text-black mt-1">{borrow.cleanNotes || "—"}</p>
          </div>

          <div>
            <p className="font-lexend text-[12px] text-[#666A6C]">Damage Notes</p>
            <p className={`font-lexend font-semibold text-[14px] mt-1 ${borrow.damagedNotes && borrow.damagedNotes !== "—" ? "text-red-500" : "text-black"}`}>
              {borrow.damagedNotes || "—"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}