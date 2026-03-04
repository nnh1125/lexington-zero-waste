"use client";

import { useRouter } from "next/navigation";

type DishProps = {
  dish: {
    id: string;
    name: string;
    category: string;
    material?: string | null;
    size?: string | null;
    location?: string | null;
    primaryImageUrl?: string | null;
    qtyAvailableForDates?: string | null;
    qtyAvailable?: string | null;
    description?: string | null;
    qtyTotal: number;
    qtyBorrowed: number;
  };
  startDate?: string | null;
  endDate?: string | null;
};

export default function InventoryItems({ dish, startDate, endDate }: DishProps) {
  const router = useRouter();
  const available = dish.qtyTotal - dish.qtyBorrowed;

  const handleViewDetails = () => {
    const params = new URLSearchParams();
    if (startDate) params.set("start", startDate);
    if (endDate) params.set("end", endDate);
    const query = params.toString();
    router.push(`/user/borrow/items/${dish.id}${query ? `?${query}` : ""}`);
  };

  return (
    <div className="overflow-x-auto font-display text-black min-h-[40vh] bg-white border border-gray-300 rounded-lg p-6 mb-8 shadow-[0_0_4px_0_#CCCECF]">
      <div className="flex justify-between content-center items-center">
        <h1 className="font-display text-sub">{dish.name}</h1>
        <div className="flex justify-center gap-4">
          <button 
            onClick={handleViewDetails}
            className="flex items-center gap-2 text-[1rem] text-secondary rounded-[50px] border-[2px] border-secondary shadow-[2px_2px_0_0_#2C3538] px-[1vw] py-[0.5vh] cursor-pointer hover:bg-secondary hover:text-white transition-colors"
          >
            View Details
          </button>
        </div>
      </div>

      <hr className="my-4 border-gray-300" />

      <div className="flex flex-row gap-[5vw] font-sans">
        {dish.primaryImageUrl && (
          <img
            className="w-[20%] object-cover rounded-md"
            src={dish.primaryImageUrl}
            alt={dish.name}
          />
        )}

        <div className="w-[25%] flex flex-col justify-between p-[1vh] items-start">
          <div>
            <p>Item Type</p>
            <p className="font-bold">{dish.category}</p> {/* Hard-coded */}
          </div>
          <div>
            <p>Quantity Available</p>
            <p className="font-bold">{dish.qtyAvailableForDates}</p>
          </div>
          <div>
            <p>Total Quantity</p>
            <p className="font-bold">{dish.qtyTotal}</p>
          </div>
        </div>

        <div className="w-[25%] flex flex-col justify-between p-[1vh] items-start">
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

        <div>
          <p className="mb-[1vh]">Description</p>
          <p>{dish.description ?? "No description provided."}</p>
        </div>
      </div>
    </div>
  );
}
