"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import bg from "./page_background.png";
import ceramicplates from "./ceramic_plates.png";
import { useBorrowCart } from "@/lib/store/useBorrowCart";

type CartItemDetails = {
  id: string;
  name: string;
  primaryImageUrl: string | null;
  quantity: number;
};

function formatDate(dateStr: string): string {
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    return `${months[m - 1] || ""} ${d}, ${y}`;
  } catch {
    return dateStr;
  }
}

export default function ConfirmBorrowDetailsCard() {
  const router = useRouter();
  const items = useBorrowCart((s) => s.items);
  const startDate = useBorrowCart((s) => s.startDate);
  const endDate = useBorrowCart((s) => s.endDate);

  const [cartItems, setCartItems] = useState<CartItemDetails[]>([]);
  const [loading, setLoading] = useState(true);

  const cartItemIds = Object.entries(items)
    .filter(([, qty]) => qty > 0)
    .map(([id]) => id);
  const cartKey = `${cartItemIds.join(",")}|${JSON.stringify(items)}`;

  useEffect(() => {
    if (cartItemIds.length === 0) {
      setCartItems([]);
      setLoading(false);
      return;
    }
    fetch(`/api/dishware?ids=${cartItemIds.join(",")}`)
      .then((r) => r.json())
      .then((data: Array<{ id: string; name: string; primaryImageUrl: string | null }>) => {
        const arr = Array.isArray(data) ? data : [];
        setCartItems(
          arr.map((d) => ({
            id: d.id,
            name: d.name,
            primaryImageUrl: d.primaryImageUrl,
            quantity: items[d.id] ?? 0,
          }))
        );
      })
      .catch(() => setCartItems([]))
      .finally(() => setLoading(false));
  }, [cartKey]);

  const startHref = startDate && endDate
    ? `/user/borrow/search?start=${startDate}&end=${endDate}`
    : "/user/borrow/search";

  return (
    <div className="min-h-screen w-screen flex bg-cover bg-center items-center justify-center"
      style={{ backgroundImage: `url(${bg.src})` }}
    >
      <div className="font-sans text-ink-600 flex flex-col self-center w-[70vw] min-h-[60%] bg-white border-[2px] border-[#CCCECF] rounded-lg
        shadow-[0_0_4px_0_rgba(17,21,22,0.25)] py-[3%] px-[7%] box-border gap-[15px]">
        <h1 className="font-display text-btn text-[32px] leading-normal text-primary">
          Confirm Borrow Details
        </h1>

        <div className="w-full h-[1px] bg-[#CCCECF]" />

        {loading ? (
          <p className="text-[#666A6C]">Loading...</p>
        ) : cartItems.length === 0 ? (
          <p className="text-[#666A6C]">Your cart is empty. Add items to borrow.</p>
        ) : (
          <div className="flex flex-col gap-[20px] w-full">
            {cartItems.map((item) => (
              <ItemRow
                key={item.id}
                name={item.name}
                qty={item.quantity}
                imgSrc={item.primaryImageUrl || ceramicplates.src}
              />
            ))}
          </div>
        )}

        <div className="w-full h-[1px] bg-[#CCCECF]" />

        {startDate && endDate && (
          <>
            <div className="flex flex-row justify-between w-full">
              <div className="flex flex-col gap-[6px]">
                <p className="font-lexend text-[12px] text-[#666A6C] leading-none">Pick up</p>
                <p className="font-lexend font-normal text-[18px] text-blacks leading-none">
                  {formatDate(startDate)} after 12:00 pm
                </p>
              </div>
              <div className="flex flex-col gap-[6px]">
                <p className="font-lexend text-[12px] text-[#666A6C] leading-none">Return</p>
                <p className="font-lexend font-normal text-[18px] text-blacks leading-none">
                  {formatDate(endDate)} before 12:00 pm
                </p>
              </div>
            </div>
            <div className="w-full h-[1px] bg-[#CCCECF]" />
          </>
        )}

        <div className="flex flex-row gap-[1vw] self-end">
          <button
            onClick={() => router.push(startHref)}
            className="flex font-display text-btn items-center justify-center text-center text-[1rem] text-primary rounded-[50px] bg-white border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-[3vw] py-[0.5vh] pt-[2vh] mr-[0.5vw] disabled:opacity-50 mt-[2vh]"
          >
            Back
          </button>
          <button
            className="flex font-display text-btn items-center justify-center text-center text-[1rem] text-primary rounded-[50px] bg-accent-1 border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-[3vw] py-[0.5vh] pt-[2vh] mr-[0.5vw] disabled:opacity-50 mt-[2vh]"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

function ItemRow({
  name,
  qty,
  imgSrc,
}: {
  name: string;
  qty: number;
  imgSrc: string;
}) {
  return (
    <div className="flex flex-row items-center justify-between gap-[16px] ">
      {/* left part (image and name) */}
      <div className="flex flex-row items-center gap-[16px]">
        <img
          className="w-[3vw] h-[3vw] border border-[#CCCECF] rounded-[8px] shadow-[0_0_4px_0_#CCCECF] object-cover"
          src={imgSrc}
          alt={name}
        />
        <p className="flex font-sans text-lg text-ink-600 justify-self-center"> {name} </p>
      </div>
      {/* Right part (quantity and delete button) */}
      <div className="flex flex-row justify-center items-center gap-[12px]">
        <div className="border-2 border-gray-200 rounded-md px-4 py-2 flex h-[5vh] w-[8vw]">
          <button 
            className="text-md font-bold leading-none hover:text-[#143A4A]"
            // onClick={() => setAmountAvailable((prev) => String(Math.max(0, (parseInt(prev) || 0) - 1)))}
          >
            -
          </button>
          <input
            className="mx-4 w-[75%] appearance-none text-center"
            type="number"
            placeholder="Any"
            value={qty}
            readOnly
            // value={amountAvailable}
            // onChange={(e) => setAmountAvailable(e.target.value)}
          />
          <button 
            className="text-md font-bold leading-none hover:text-[#143A4A]"
            // onClick={() => setAmountAvailable((prev) => String((parseInt(prev) || 0) + 1))}
          >
            +
          </button>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M7 21C6.45 21 5.97934 20.8043 5.588 20.413C5.19667 20.0217 5.00067 19.5507 5 19V6C4.71667 6 4.47934 5.904 4.288 5.712C4.09667 5.52 4.00067 5.28267 4 5C3.99934 4.71733 4.09534 4.48 4.288 4.288C4.48067 4.096 4.718 4 5 4H9C9 3.71667 9.096 3.47933 9.288 3.288C9.48 3.09667 9.71734 3.00067 10 3H14C14.2833 3 14.521 3.096 14.713 3.288C14.905 3.48 15.0007 3.71733 15 4H19C19.2833 4 19.521 4.096 19.713 4.288C19.905 4.48 20.0007 4.71733 20 5C19.9993 5.28267 19.9033 5.52033 19.712 5.713C19.5207 5.90567 19.2833 6.00133 19 6V19C19 19.55 18.8043 20.021 18.413 20.413C18.0217 20.805 17.5507 21.0007 17 21H7ZM10 17C10.2833 17 10.521 16.904 10.713 16.712C10.905 16.52 11.0007 16.2827 11 16V9C11 8.71667 10.904 8.47933 10.712 8.288C10.52 8.09667 10.2827 8.00067 10 8C9.71734 7.99933 9.48 8.09533 9.288 8.288C9.096 8.48067 9 8.718 9 9V16C9 16.2833 9.096 16.521 9.288 16.713C9.48 16.905 9.71734 17.0007 10 17ZM14 17C14.2833 17 14.521 16.904 14.713 16.712C14.905 16.52 15.0007 16.2827 15 16V9C15 8.71667 14.904 8.47933 14.712 8.288C14.52 8.09667 14.2827 8.00067 14 8C13.7173 7.99933 13.48 8.09533 13.288 8.288C13.096 8.48067 13 8.718 13 9V16C13 16.2833 13.096 16.521 13.288 16.713C13.48 16.905 13.7173 17.0007 14 17Z" fill="black"/>
        </svg>
      </div>
    </div>
  );
}

