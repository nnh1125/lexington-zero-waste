'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import checkIcon from "@/assets/check.svg";
import { useMediaQuery } from 'react-responsive';

type ItemType = {
  dishwareId: string;
  dishware: {
    name: string;
    primaryImageUrl?: string | null;
  };
  qtyRequested: number;
}

interface BorrowsBoxProps {
  borrowId: string;
  items?: ItemType[];
  pickupAt: string;
  returnDueAt: string;
  status?: string;
  onCancelSuccess?: () => void;
}

export default function BorrowsBox({ borrowId, items, pickupAt, returnDueAt, status, onCancelSuccess }: BorrowsBoxProps) {
  const [showPopup, setShowPopup] = useState(false);
  const router = useRouter();
  
  const now = new Date();
  const pickupDate = new Date(pickupAt);
  const returnDueDate = new Date(returnDueAt);
  
  // Consistency: Overdue logic from BorrowCard
  const isOverdue = returnDueDate < now && status === "active";
  const showCheckmark = status === "active";

  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  async function cancelBorrow() {
    try {
      const res = await fetch(`/api/borrows/${borrowId}/cancel`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to cancel");
      setShowPopup(false);
      onCancelSuccess?.();
      router.refresh();
    } catch (err) {
      console.error(err);
      alert("Something went wrong cancelling the borrow.");
    }
  }

  return (
    <div className="w-full">
      <div 
        className={`w-full text-black bg-white rounded-[20px] p-[20px] border mb-6 ${
          isOverdue ? "border-red-600" : "border-gray-300"
        }`}
        style={{ boxShadow: "0 0 4px 0 #CCCECF" }}
      >
        {/* DATES + BUTTON SECTION */}
        <div className={isMobile ? "flex flex-col justify-between items-start" : "flex justify-between items-start mb-6"}>
          <div className={isMobile ? "w-full flex justify-between" : "grid grid-cols-2 gap-4 w-full"}>
            <div>
              <p className="text-sm text-gray-600 font-sans mb-1">Pick up after 12pm</p>
              <p className="text-2xl font-Rokkit font-semibold">
                {pickupDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                {showCheckmark && (
                  <img src={checkIcon.src} alt="" className="ml-2 w-6 h-6 inline-block" />
                )}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-600 font-sans mb-1">Return before 12pm</p>
              <p className="text-2xl font-sans font-semibold">
                {returnDueDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                {isOverdue && (
                  <span className="ml-3 text-red-600 text-sm font-sans font-bold">Overdue</span>
                )}
              </p>
            </div>
          </div>

          <div className={isMobile ? "w-full flex justify-center mt-6 mb-6" : "ml-6"}>
            {status === "active" ? (
              <button
                onClick={() => router.push(`/user/return/confirm/${borrowId}`)}
                className="inline-flex items-center justify-center text-white font-display h-[59px] w-[263px] rounded-[50px] bg-[#037C57] text-2xl hover:bg-[#1E4A21] transition-colors"
                style={{ border: "2px solid #08455A", boxShadow: "4px 4px 0 0 #08455A" }}
              >
                Mark Returned
              </button>
            ) : (
              <button
                onClick={() => setShowPopup(true)}
                className="inline-flex items-center justify-center text-[#08455A] font-display h-[59px] w-[263px] rounded-[50px] bg-white text-2xl hover:bg-gray-50 transition-colors"
                style={{ border: "2px solid #08455A", boxShadow: "4px 4px 0 0 #08455A" }}
              >
                Cancel Borrow
              </button>
            )}
          </div>
        </div>

        {/* ITEMS SECTION */}
        <div className="flex flex-col space-y-4 pb-5 pt-5 border-t">
          {items?.map((item) => (
            <div key={item.dishwareId} className="flex items-center gap-4">
              <img
                src={item.dishware.primaryImageUrl || "/placeholder.png"}
                alt={item.dishware.name}
                className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5"
                style={{ boxShadow: "0px 0px 4px 0px rgba(17, 21, 22, 0.25)" }}
              />
              <Link
                href={`/user/borrow/items/${item.dishwareId}`}
                className="underline"
              >
                {item.dishware.name} x {item.qtyRequested}
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* POPUP OVERLAY */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div 
            className="w-[500px] p-[40px] flex flex-col gap-[20px] bg-white border-[2px] border-[#08455A] rounded-[20px]"
            style={{ boxShadow: "8px 8px 0 0 #08455A" }}
          >
            <h2 className="text-3xl font-display text-black text-center">
              Are you sure you want to cancel?
            </h2>

            <div className="flex flex-col space-y-4 py-4 border-y border-gray-200">
              {items?.map((item) => (
                <div key={item.dishwareId} className="flex items-center gap-4 text-black">
                  <img 
                    src={item.dishware.primaryImageUrl || "/placeholder.png"}
                    className="w-[40px] h-[40px] object-cover rounded-[8px] border border-[#CCCECF]"
                    alt=""
                  />
                  <p className="font-sans font-semibold text-lg">
                    {item.dishware.name} x {item.qtyRequested}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-center font-sans text-gray-600">This action cannot be undone.</p>

            <div className="flex justify-center gap-4 mt-4">
              <button
                onClick={() => setShowPopup(false)}
                className="flex-1 font-display text-xl h-[60px] rounded-[50px] bg-white border-2 border-[#08455A] text-[#08455A] shadow-[4px_4px_0_0_#08455A]"
              >
                No, Keep it
              </button>
              <button
                onClick={cancelBorrow}
                className="flex-1 font-display text-xl h-[60px] rounded-[50px] bg-red-500 border-2 border-[#08455A] text-white shadow-[4px_4px_0_0_#08455A]"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}