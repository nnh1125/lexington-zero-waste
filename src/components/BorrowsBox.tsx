'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import checkIcon from "@/assets/check.svg";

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

function formatDate(timestamp: string | Date): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function BorrowsBox({ borrowId, items, pickupAt, returnDueAt, status, onCancelSuccess }: BorrowsBoxProps) {

  const [showPopup, setShowPopup] = useState(false);
  const router = useRouter();

  async function cancelBorrow() {
    try {
      const res = await fetch(`/api/borrows/${borrowId}/cancel`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        console.error(data.error);
        alert(data.error || "Failed to cancel borrow.");
        return;
      }

      setShowPopup(false);
      onCancelSuccess?.();
      router.refresh();

    } catch (err) {
      console.error("Cancel failed:", err);
      alert("Something went wrong cancelling the borrow.");
    }
  }

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4 py-4 px-8 border-2 border-gray-300 rounded-lg">

        {/* Dates + Button */}
        <div className="flex justify-between items-center text-black">
          <div>
            <p>Pick up after 12pm</p>
            <div className="flex flex-row items-center gap-2">
              <p className="font-display text-btn mt-2">{formatDate(pickupAt)}</p>
              {status === "active" && <img src={checkIcon.src} alt="" className="w-6 h-6" />}
            </div>
          </div>

          <div>
            <p>Return before 12pm</p>
            <p className="font-display text-btn mt-2">{formatDate(returnDueAt)}</p>
          </div>

          {status === "active" ? (
            <button
              onClick={() => router.push(`/user/return/confirm/${borrowId}`)}
              className="px-8 pt-2 rounded-full border-2 border-primary text-btn text-white bg-[var(--secondary-1)] inline-flex items-center cursor-pointer justify-center"
              style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
            >
              Mark Returned
            </button>
          ) : (
            <button
              onClick={() => setShowPopup(true)}
              className="px-8 pt-2 rounded-full border-2 border-primary text-btn text-primary inline-flex items-center cursor-pointer justify-center"
              style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
            >
              Cancel Borrow
            </button>
          )}
        </div>

        <hr className="border-t border-gray-300" />

        {/* Items */}
        <div className="flex flex-col space-y-reverse space-y-4 pb-5 pt-5">
          {items?.map((item) => (
            <div className="flex items-center gap-4 text-black" key={item.dishwareId}>
              {item.dishware.primaryImageUrl && (
                <img
                  className="w-[50px] h-[50px] object-cover rounded-md"
                  src={item.dishware.primaryImageUrl}
                  alt={item.dishware.name}
                />
              )}
              <Link
                key={item.dishwareId}
                href={`/user/borrow/items/${item.dishwareId}`}
                className="underline"
              >
                {item.dishware.name} x {item.qtyRequested}
              </Link>
             
            </div>
          ))}
        </div>

      </div>

      {/* Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="w-[400px] p-[40px] flex flex-col gap-[20px] bg-white border-[2px] border-primary rounded-[10px]">

            <h2 className="text-2xl font-display text-black text-center">
              Are you sure you want to cancel this borrow?
            </h2>

            <hr className="border-t border-gray-300" />

            {/* Items inside popup */}
            <div className="flex flex-col-reverse space-y-reverse space-y-4 py-3">
              {items?.map((item) => (
                <div key={item.dishwareId} className="flex items-center gap-4 text-black">

                  <img 
                    src={item.dishware?.primaryImageUrl || "/placeholder.png"}
                    alt={item.dishware?.name || "Item"}
                    className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5"
                    style={{ boxShadow: "0px 0px 4px 0px rgba(17, 21, 22, 0.25)" }}
                  />

                  <div>
                    <h3 className="font-sans underline text-[18px] pb-1 w-fit">
                      {item.dishware?.name} x {item.qtyRequested}
                    </h3>
                  </div>

                </div>
              ))}
            </div>

            <hr className="border-t border-gray-300" />

            <h2 className="text-large font-sans text-black text-center">
              This action cannot be undone.
            </h2>

            <div className="flex justify-center gap-[20px] mt-auto pt-[10px]">

              <button
                onClick={() => setShowPopup(false)}
                className="flex font-display text-xl items-center justify-center text-primary 
                w-[300px] h-[69px] pt-[25px] pb-[25px] gap-[10px]
                rounded-[50px] bg-white border-[3px] border-primary
                shadow-[4px_4px_0_0_#08455A]"
              >
                No
              </button>

              <button
                onClick={cancelBorrow}
                className="flex font-display text-xl items-center justify-center text-primary
                w-[300px] h-[69px] pt-[25px] pb-[25px] gap-[10px]
                rounded-[50px] bg-accent-1 border-[3px] border-primary
                shadow-[4px_4px_0_0_#08455A]"
              >
                Yes
              </button>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}