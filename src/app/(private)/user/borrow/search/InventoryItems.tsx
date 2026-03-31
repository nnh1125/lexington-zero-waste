"use client";

import { useRouter } from "next/navigation";
import { useBorrowCart } from "@/lib/store/useBorrowCart";

type DishProps = {
  dish: {
    id: string;
    name: string;
    category?: string | null;
    material?: string | null;
    size?: string | null;
    location?: string | null;
    primaryImageUrl?: string | null;
    qtyAvailableForDates?: number | string | null;
    qtyAvailable?: number | string | null;
    description?: string | null;
    qtyTotal: number;
    qtyBorrowed: number;
    unit?: number;
  };
  startDate?: string | null;
  endDate?: string | null;
};

export default function InventoryItems({ dish, startDate, endDate }: DishProps) {
  const router = useRouter();
  const cartItems = useBorrowCart((s) => s.items);
  const unitSize = dish.unit ?? 1;
  const baseAvailable = dish.qtyAvailableForDates != null
    ? Number(dish.qtyAvailableForDates)
    : Math.max(0, (dish.qtyTotal || 0) - (dish.qtyBorrowed || 0));
  const inCart = (cartItems[dish.id] || 0) * unitSize;
  const quantityAvailable = Math.max(0, baseAvailable - inCart);

  const handleViewDetails = () => {
    const params = new URLSearchParams();
    if (startDate) params.set("start", startDate);
    if (endDate) params.set("end", endDate);
    const query = params.toString();
    router.push(`/user/borrow/items/${dish.id}${query ? `?${query}` : ""}`);
  };

  return (
    <div className="overflow-x-auto font-display text-black min-h-[40vh] bg-white border border-s-black rounded-lg p-6 mb-8 shadow-[0_0_4px_0_#CCCECF]">
      <div className="flex justify-between content-center items-center">
        <h1 className="font-display text-btn">{dish.name}</h1>
        <div className="flex justify-center gap-4">
          <button 
            onClick={handleViewDetails}
            className="flex items-center gap-2 text-[1rem] text-white rounded-[50px] border-[2px] bg-secondary border-primary !shadow-[4px_4px_0_0_var(--primary)] pt-2 px-[1vw] py-[0.5vh] cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>

      <hr className="my-4 border-gray-300" />

      <div className="flex flex-row gap-[40px] font-sans">
        {dish.primaryImageUrl && (
          <img
            className="w-[20%] object-cover rounded-md"
            src={dish.primaryImageUrl}
            alt={dish.name}
          />
        )}

        <div className="w-[25%] flex flex-col gap-[20px] p-[1vh] items-start">
          <div>
            <p>Item Type</p>
            <p className="font-bold">{dish.category}</p> 
          </div>
          <div>
            <p>Quantity Available</p>
            <p className="font-bold">{quantityAvailable}</p>
          </div>
          <div>
            <p>Total Quantity</p>
            <p className="font-bold">{dish.qtyTotal}</p>
          </div>
        </div>

        <div className="w-[25%] flex flex-col gap-[20px] p-[1vh] items-start">
          <div>
            <p>Material</p>
            <p className="font-bold">{dish.material ?? "Unknown"}</p>
          </div>
          <div>
            <p>Size</p>
            <p className="font-bold">{dish.size ?? "Unknown"}</p>
          </div>
          <div>
            <p>Location</p>
            <p className="font-bold">{dish.location ?? "Unknown"}</p>
          </div>
        </div>

        <div className="w-[25%] flex flex-col gap-[20px] p-[1vh] items-start">
          <p className="mb-[1vh]">Description</p>
          <p>{dish.description ?? "No description provided."}</p>
        </div>
      </div>
    </div>
  );
}
