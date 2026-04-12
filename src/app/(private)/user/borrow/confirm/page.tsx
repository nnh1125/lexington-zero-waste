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
  unit: number;
  maxQuantity: number;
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
  const clearCart = useBorrowCart((s) => s.clearCart);
  const removeItem = useBorrowCart((s) => s.removeItem);
  const setQuantity = useBorrowCart((s) => s.setQuantity);

  const [cartItems, setCartItems] = useState<CartItemDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CartItemDetails | null>(null);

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
    if (!startDate || !endDate) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    Promise.all(
      cartItemIds.map(async (id) => {
        const res = await fetch(
          `/api/dishware/availability/${id}?startDate=${startDate}&endDate=${endDate}`
        );
        if (!res.ok) {
          throw new Error(`Failed to fetch availability for ${id}`);
        }
        return res.json();
      })
    )
      .then((data: Array<{ id: string; name: string; primaryImageUrl: string | null; unit?: number; qtyAvailableForDates?: number }>) => {
        const arr = Array.isArray(data) ? data : [];
        setCartItems(
          arr.map((d) => ({
            id: d.id,
            name: d.name,
            primaryImageUrl: d.primaryImageUrl,
            quantity: items[d.id] ?? 0,
            unit: d.unit ?? 1,
            maxQuantity: Math.max(
              1,
              Math.floor((d.qtyAvailableForDates ?? 0) / (d.unit ?? 1))
            ),
          }))
        );
      })
      .catch(() => setCartItems([]))
      .finally(() => setLoading(false));
  }, [cartKey, startDate, endDate]);

  const startHref = startDate && endDate
    ? `/user/borrow/search?start=${startDate}&end=${endDate}`
    : "/user/borrow/search";

  const handleConfirm = async () => {
    if (!startDate || !endDate || cartItems.length === 0) {
      alert("Please add items and select dates before confirming.");
      return;
    }

    setSubmitting(true);
    try {
      // Cart stores unit-groups; API expects piece count. Multiply by unit per dishware.
      const dishwareMap = new Map(cartItems.map((c) => [c.id, c]));
      const itemsPayload = Object.entries(items)
        .filter(([, qty]) => qty > 0)
        .map(([dishwareId, unitGroups]) => {
          const unit = dishwareMap.get(dishwareId)?.unit ?? 1;
          return { dishwareId, qtyRequested: unitGroups * unit };
        });

      const res = await fetch("/api/borrows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickupAt: `${startDate}T12:00:00.000Z`,
          returnDueAt: `${endDate}T11:59:00.000Z`,
          items: itemsPayload,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to create borrow");
      }

      clearCart();
      router.push("/user/borrow-history");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
      router.push("../../user?confirmed=true");
    }
  };

  const handleQuantityChange = (itemId: string, nextQuantity: number) => {
    const currentItem = cartItems.find((item) => item.id === itemId);
    const maxQuantity = currentItem?.maxQuantity ?? 1;
    const clampedQuantity = Math.min(nextQuantity, maxQuantity);

    if (nextQuantity <= 0) {
      removeItem(itemId);
      setCartItems((prev) => prev.filter((item) => item.id !== itemId));
      return;
    }

    setQuantity(itemId, clampedQuantity);
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: clampedQuantity } : item
      )
    );
  };

  return (
    <div className="min-h-screen w-screen flex bg-cover bg-center px-[100px] py-[50px] items-center justify-center"
      style={{ backgroundImage: `url(${bg.src})` }}
    >
      <div className="font-sans text-ink-600 flex flex-col self-center w-[70vw] min-h-[60%] bg-white border-[2px] border-[#CCCECF] rounded-lg
        shadow-[0_0_4px_0_rgba(17,21,22,0.25)] py-[3%] px-[7%] box-border gap-[15px]">
        <h1 className="font-display text-btn text-[32px] leading-normal text-primary ">
          Confirm Borrow Details
        </h1>

        <div className="w-full h-[1px] bg-[#CCCECF]" />

        {loading ? (
          <p className="text-[#666A6C]">Loading...</p>
        ) : cartItems.length === 0 ? (
          <p className="text-[#666A6C]">Your cart is empty. Add items to borrow.</p>
        ) : (
          <div className="flex flex-col gap-[20px] w-full font-sans text-black text-[23px]">
            {cartItems.map((item) => (
              <ItemRow
                key={item.id}
                name={item.name}
                qty={item.quantity * item.unit}
                imgSrc={item.primaryImageUrl || ceramicplates.src}
                canIncrement={item.quantity < item.maxQuantity}
                canDecrement={item.quantity > 1}
                onIncrement={() => handleQuantityChange(item.id, item.quantity + 1)}
                onDecrement={() => handleQuantityChange(item.id, item.quantity - 1)}
                onDelete={() => setPendingDelete(item)}
              />
            ))}
          </div>
        )}

        <div className="w-full h-[1px] bg-[#CCCECF]" />

        {startDate && endDate && (
          <>
            <div className="flex flex-row justify-between w-full">
              <div className="flex flex-col gap-[6px]">
                <p className="font-sans text-[15px] text-[#666A6C] leading-none">Pick up</p>
                <p className="font-sans font-normal text-[23px] text-blacks leading-none font-normal">
                  {formatDate(startDate)} after 12:00 pm
                </p>
              </div>
              <div className="flex flex-col gap-[6px]">
                <p className="font-sans text-[15px] text-[#666A6C] leading-none">Return</p>
                <p className="font-sans font-normal text-[23px] text-blacks leading-none font-normal">
                  {formatDate(endDate)} before 12:00 pm
                </p>
              </div>
            </div>
            <div className="w-full h-[1px] bg-[#CCCECF]" />
          </>
        )}

        {/* Delete confirmation modal */}
        {pendingDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-2xl shadow-xl flex flex-col items-center gap-6 px-12 py-10 min-w-[340px]">
              <p className="font-display text-[22px] text-black font-semibold">Remove this item?</p>
              <img
                src={pendingDelete.primaryImageUrl || ceramicplates.src}
                alt={pendingDelete.name}
                className="w-28 h-28 object-cover rounded-lg border border-gray-200"
              />
              <p className="font-sans text-[16px] text-black">{pendingDelete.name}</p>
              <div className="flex flex-row gap-4">
                <button
                  onClick={() => setPendingDelete(null)}
                  className="font-display text-primary rounded-[50px] bg-white border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-8 py-3"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    removeItem(pendingDelete.id);
                    setCartItems((prev) => prev.filter((i) => i.id !== pendingDelete.id));
                    setPendingDelete(null);
                  }}
                  className="font-display text-primary rounded-[50px] bg-accent-1 border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-8 py-3"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-[1.5vh] flex flex-col gap-[3.2vh] w-[1028px] h-[865px]">
          <section className="flex flex-col gap-[0.8vh]">
            <h3 className="text-[32px] leading-none font-display text-primary font-medium">
              Borrower Responsibilities
            </h3>
            <p className="text-[23px] leading-[1.2] font-sans font-normal text-black">
              Every Borrower is responsible for the safekeeping, cleanliness, and
              timely return of all borrowed items. To that end, every borrower
              shall:
            </p>
            <ol className="list-decimal space-y-[0.2vh] pl-[1.35vw] text-[23px] leading-[1.2] font-sans">
              <li>Handle all items carefully to avoid damage or loss.</li>
              <li>
                Pick up and return each item borrowed in the allotted timeframe.
                This is a community resource; another person may be counting on
                the same items for their event.
              </li>
              <li>Wash and dry each item as directed prior to return.</li>
              <li>
                Report any damage, loss, or breakage immediately upon return.
              </li>
              <li>
                Acknowledge that repeated losses, breakages, late returns or
                return of dirty items may result in suspension of borrowing
                privileges.
              </li>
              <li>
                Agree to compensate LexShareWare fairly for any damage or loss
                that occurs to items while in their possession.
              </li>
            </ol>
          </section>

          <section className="flex flex-col gap-[0.35vh]">
            <h3  className="text-[32px] leading-none font-display text-primary font-medium">
              Handling and Use of LexShareWare Items
            </h3>
            <p className="text-[23px] leading-[1.2] font-sans font-normal text-black">The Borrower shall:</p>
            <ol  className="list-decimal space-y-[0.2vh] pl-[1.35vw] text-[23px] leading-[1.2] font-sans text-black">
              <li>Handle all items carefully to avoid chips, cracks, or loss.</li>
              <li>
                Not leave borrowed items unattended or mix with personal or other
                items.
              </li>
              <li>
                Keep borrowed items in a clean and covered area when not in use.
              </li>
              <li>
                Avoid exposing items to extreme heat, chemicals, or misuse (e.g.
                using plates as trays or for storage, play or unapproved use).
              </li>
            </ol>
          </section>


          <section className="flex flex-col gap-[0.35vh]">
            <h3 className="text-[32px] leading-none font-display text-primary font-medium">
              Cleaning and Returning of LexShareWare Items
            </h3>
            <p className="text-[23px] leading-[1.2] font-sans font-normal text-black">The Borrower shall:</p>
            <ol  className="list-decimal space-y-[0.2vh] pl-[1.35vw] text-[23px] leading-[1.2] font-sans text-black">
              <li>Wash and dry all dishware and utensils in a dishwasher.</li>
              <li>
                Wash other items in a sink or washing machine as appropriate.
              </li>
              <li>Sort items into their respective bins for efficient return.</li>
              <li>
                Return items to the designated return location at the agreed-upon
                time. If you must request a change in date or time, please notify
                LexShareWare 24 hours in advance.
              </li>
            </ol>
          </section>
        </div>
       <div className="w-full h-[1px] bg-[#CCCECF]" />

        <div className="flex flex-row gap-[1vw] self-end">
          <button
            onClick={() => router.push(startHref)}
            className="flex font-display text-btn items-center justify-center text-center text-[1rem] text-primary rounded-[50px] bg-white border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-[3vw] py-[0.5vh] pt-[2vh] mr-[0.5vw] disabled:opacity-50 mt-[2vh]"
          >
            Back
          </button>
          <button
            onClick={handleConfirm}
            disabled={submitting || cartItems.length === 0 || !startDate || !endDate}
            className="flex font-display text-btn items-center justify-center text-center text-[1rem] text-primary rounded-[50px] bg-accent-1 border-[2px] border-primary shadow-[4px_4px_0_0_#08455A] px-[3vw] py-[0.5vh] pt-[2vh] mr-[0.5vw] disabled:opacity-50 mt-[2vh]"
          >
            {submitting ? "Submitting..." : "Confirm"}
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
  canIncrement,
  canDecrement,
  onIncrement,
  onDecrement,
  onDelete,
}: {
  name: string;
  qty: number;
  imgSrc: string;
  canIncrement: boolean;
  canDecrement: boolean;
  onIncrement: () => void;
  onDecrement: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-row items-center justify-between gap-[20px] px-[10px]">
      {/* left part (image and name) */}
      <div className="flex flex-row items-center gap-[16px]">
        <img
          className="w-[3vw] h-[3vw] border border-[#CCCECF] rounded-[8px] shadow-[0_0_4px_0_#CCCECF] object-cover"
          src={imgSrc}
          alt={name}
        />
        <p className="flex font-sans text-[23px] text-black justify-self-center"> {name} </p>
      </div>
      {/* Right part (quantity and delete) */}
      <div className="flex flex-row justify-center items-center gap-[15px]">
        <div className="flex h-[49px] items-center gap-[10px] rounded-[10px] border-[2px] border-[#CCCECF] px-[10px]">
          <button
            type="button"
            onClick={onDecrement}
            disabled={!canDecrement}
            className="font-sans text-[23px] leading-none text-[#808587] hover:opacity-70 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label={`Decrease quantity of ${name}`}
          >
            -
          </button>
          <p className="min-w-[32px] text-center font-sans text-[23px] font-normal text-black">{qty}</p>
          <button
            type="button"
            onClick={onIncrement}
            disabled={!canIncrement}
            className="font-sans text-[28px] leading-none text-black hover:opacity-70 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label={`Increase quantity of ${name}`}
          >
            +
          </button>
        </div>
          <button type="button" onClick={onDelete} className="hover:opacity-70 transition-opacity">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M7 21C6.45 21 5.97934 20.8043 5.588 20.413C5.19667 20.0217 5.00067 19.5507 5 19V6C4.71667 6 4.47934 5.904 4.288 5.712C4.09667 5.52 4.00067 5.28267 4 5C3.99934 4.71733 4.09534 4.48 4.288 4.288C4.48067 4.096 4.718 4 5 4H9C9 3.71667 9.096 3.47933 9.288 3.288C9.48 3.09667 9.71734 3.00067 10 3H14C14.2833 3 14.521 3.096 14.713 3.288C14.905 3.48 15.0007 3.71733 15 4H19C19.2833 4 19.521 4.096 19.713 4.288C19.905 4.48 20.0007 4.71733 20 5C19.9993 5.28267 19.9033 5.52033 19.712 5.713C19.5207 5.90567 19.2833 6.00133 19 6V19C19 19.55 18.8043 20.021 18.413 20.413C18.0217 20.805 17.5507 21.0007 17 21H7ZM10 17C10.2833 17 10.521 16.904 10.713 16.712C10.905 16.52 11.0007 16.2827 11 16V9C11 8.71667 10.904 8.47933 10.712 8.288C10.52 8.09667 10.2827 8.00067 10 8C9.71734 7.99933 9.48 8.09533 9.288 8.288C9.096 8.48067 9 8.718 9 9V16C9 16.2833 9.096 16.521 9.288 16.713C9.48 16.905 9.71734 17.0007 10 17ZM14 17C14.2833 17 14.521 16.904 14.713 16.712C14.905 16.52 15.0007 16.2827 15 16V9C15 8.71667 14.904 8.47933 14.712 8.288C14.52 8.09667 14.2827 8.00067 14 8C13.7173 7.99933 13.48 8.09533 13.288 8.288C13.096 8.48067 13 8.718 13 9V16C13 16.2833 13.096 16.521 13.288 16.713C13.48 16.905 13.7173 17.0007 14 17Z" fill="black"/>
            </svg>
          </button>
      </div>
    </div>
  );
}
