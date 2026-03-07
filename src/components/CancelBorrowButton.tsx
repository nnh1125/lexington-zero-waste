'use client'

import { useState } from "react";
import { useRouter } from "next/navigation";

// Minimal type - accepts Prisma borrows and other borrow-like shapes
type BorrowItem = {
  id: string;
  qtyRequested: number;
  dishware?: { name?: string | null; primaryImageUrl?: string | null } | null;
};
export type CancelBorrowButtonBorrow = {
  id: string;
  items?: BorrowItem[];
};

export default function CancelBorrowButton({ borrow }: { borrow: CancelBorrowButtonBorrow }) {
  const [showPopup, setShowPopup] = useState(false);
  const router = useRouter();

  async function cancelBorrow() {
    try {
      const res = await fetch(`/api/borrows/${borrow.id}/cancel`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to cancel borrow.");
        return;
      }

      setShowPopup(false);
      router.refresh();

    } catch (err) {
      console.error(err);
      alert("Something went wrong cancelling the borrow.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowPopup(true)}
        className="text-[#08455A] font-display h-[59px] w-[263px] rounded-[50px] bg-white text-2xl cursor-pointer transition-colors"
        style={{
          border: "2px solid #08455A",
          boxShadow: "4px 4px 0 0 #08455A",
        }}
      >
        Cancel Borrow
      </button>

      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="w-[400px] p-[40px] flex flex-col gap-[20px] bg-white border-[2px] border-primary rounded-[10px]">

            <h2 className="text-2xl font-display text-black text-center">
              Are you sure you want to cancel this borrow?
            </h2>

            <hr className="border-t border-gray-300" />

            {/* Items */}
            <div className="flex flex-col-reverse space-y-reverse space-y-4 py-3">
              {borrow.items?.map((item) => (
                <div key={item.id} className="flex items-center gap-4 text-black">

                  <img
                    src={item.dishware?.primaryImageUrl || "/placeholder.png"}
                    alt={item.dishware?.name || "Item"}
                    className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5"
                    style={{
                      boxShadow: "0px 0px 4px 0px rgba(17,21,22,0.25)",
                    }}
                  />

                  <h3 className="font-sans underline text-[18px]">
                    {item.dishware?.name} x {item.qtyRequested}
                  </h3>

                </div>
              ))}
            </div>

            <hr className="border-t border-gray-300" />

            <p className="text-center text-black">
              This action cannot be undone.
            </p>

            <div className="flex justify-center gap-[20px] mt-auto pt-[10px]">

              <button
                onClick={() => setShowPopup(false)}
                className="flex font-display text-xl items-center justify-center cursor-pointer text-primary 
                w-[250px] h-[69px]
                rounded-[50px] bg-white border-[3px] border-primary
                shadow-[4px_4px_0_0_#08455A]"
              >
                No
              </button>

              <button
                onClick={cancelBorrow}
                className="flex font-display text-xl items-center justify-center cursor-pointer text-primary
                w-[250px] h-[69px]
                rounded-[50px] bg-accent-1 border-[3px] border-primary
                shadow-[4px_4px_0_0_#08455A]"
              >
                Yes
              </button>

            </div>
          </div>
        </div>
      )}
    </>
  );
}