"use client";

import { useRouter } from "next/navigation";
import sampleImage from "./ceramic_plates 1.png";

type DishProps = {
  dish: {
    id: string;
    name: string;
    category: string;
    material?: string | null;
    size?: string | null;
    location?: string | null;
    primaryImageUrl?: string | null;
    description?: string | null;
    qtyTotal: number;
    qtyBorrowed: number;
  };
};

export default function InventoryItems({ dish }: DishProps) {
  const router = useRouter();
  const available = dish.qtyTotal - dish.qtyBorrowed;

  const handleEdit = () => {
    router.push(`/admin/inventory/${dish.id}/edit`);
  };

  const handleViewDetails = () => {
    router.push(`/admin/inventory/${dish.id}/view`);
  };

  return (
    <div className="overflow-x-auto bg-white font-display text-black min-h-[40vh] border border-gray-300 rounded-lg p-6 mb-8 shadow-[0_0_4px_0_#CCCECF]">
      <div className="flex justify-between content-center items-center">
        <h1 className="text-h1">{dish.name}</h1>
        <div className="flex justify-center gap-6">
          <button 
            type="button"
            onClick={handleEdit}
            className="flex flex-row items-center text-center gap-[0.5vw] text-btn-sm text-secondary rounded-[100vw] border-[2px] border-secondary shadow-[2px_2px_0_0_#0B6B57] px-[1vw] py-[1vh] cursor-pointer hover:bg-[#F3FAF8] transition-colors"
            // className="flex flex-row items-center gap-[0.5vw] border-[0.1vw] border-secondary text-secondary rounded-[100vw] px-[1.1vw] py-[0.9vh] shadow-[2px_2px_0_0_#0B6B57] cursor-pointer hover:bg-[#F3FAF8] transition-colors"
            >
            Edit
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M3 17.25V21H6.75L17.81 9.94L14.06 6.19L3 17.25ZM20.71 7.04C20.8027 6.94749 20.8762 6.8376 20.9264 6.71663C20.9766 6.59565 21.0024 6.46597 21.0024 6.335C21.0024 6.20403 20.9766 6.07435 20.9264 5.95338C20.8762 5.83241 20.8027 5.72252 20.71 5.63L18.37 3.29C18.2775 3.1973 18.1676 3.12375 18.0466 3.07357C17.9257 3.02339 17.796 2.99756 17.665 2.99756C17.534 2.99756 17.4043 3.02339 17.2834 3.07357C17.1624 3.12375 17.0525 3.1973 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z" fill="#037C57" />
            </svg>
          </button>
          <button 
            onClick={handleViewDetails}
            className="flex flex-row items-center text-center gap-[0.5vw] text-btn-sm text-primary rounded-[50px] border-[2px] border-primary shadow-[2px_2px_0_0_#08455A] px-[1vw] py-[1vh] cursor-pointer hover:bg-primary hover:text-white transition-colors"
          >
            View Details
          </button>
        </div>
      </div>

      <hr className="my-4 border-gray-300" />

      <div className="flex flex-row items-start gap-[5vw] font-sans">
        <img
          className="w-[20%] object-cover rounded-md"
          src={dish.primaryImageUrl || sampleImage.src}
          alt={dish.name}
        />

        <div className="w-[25%] flex flex-1 flex-col items-start gap-5 p-2.5">
          <div className="flex flex-col items-start gap-2.5">
            <p className="text-help">Item Type</p>
            <p className="text-p-bold">{dish.category}</p>
          </div>
          <div className="flex flex-col items-start gap-2.5">
            <p className="text-help">Currently Available</p>
            <p className="text-p-bold">{available}</p>
          </div>
          <div className="flex flex-col items-start gap-2.5">
            <p className="text-help">Total Quantity</p>
            <p className="text-p-bold">{dish.qtyTotal}</p>
          </div>
        </div>

        <div className="w-[25%] flex flex-1 flex-col items-start gap-5 p-2.5">
          <div className="flex flex-col items-start gap-2.5">
            <p className="text-help">Material</p>
            <p className="text-p-bold">{dish.material ?? "Unknown"}</p>
          </div>
          <div className="flex flex-col items-start gap-2.5">
            <p className="text-help">Size</p>
            <p className="text-p-bold">{dish.size ?? "Unknown"}</p>
          </div>
          <div className="flex flex-col items-start gap-2.5">
            <p className="text-help">Location</p>
            <p className="text-p-bold">{dish.location ?? "Unknown"}</p>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-start gap-2.5 p-2.5">
          <p className="text-help">Description</p>
          <p className="text-p">{dish.description ?? "No description provided."}</p>
        </div>
      </div>
    </div>
  );
}
