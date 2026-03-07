"use client";

import { BorrowRecord } from "./BorrowsCard";
import { useState, useEffect } from "react";

type Props = {
  borrow: BorrowRecord;
  onClose: () => void;
  onSaved: () => void;
};

export default function EditBorrowPopup({ borrow, onClose, onSaved }: Props) {
    const [borrowDate, setBorrowDate] = useState(new Date(borrow.borrowedDateText).toISOString().split("T")[0]);
    const [returnDate, setReturnDate] = useState(new Date(borrow.returnedDateText).toISOString().split("T")[0]);
    const [purpose, setPurpose] = useState(borrow.purpose);

    async function handleSave() {
        console.log("Updating borrow:", borrow.id);
        try {
            const res = await fetch(`../api/borrows/${borrow.id}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                notes: purpose,
                pickupAt: borrowDate,
                returnDueAt: returnDate
            }),
            });

            if (!res.ok) {
                throw new Error("Failed to update borrow");
            }

            onSaved();
            setBorrowDate("");
            setReturnDate("");
            setPurpose("");
            console.log("Borrow updated");

            onClose(); // close modal
        } catch (err) {
            console.error(err);
        }
    }
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 text-(--ink-950)">

      {/* Modal */}
      <div className="bg-white w-[520px] rounded-xl shadow-lg p-6 flex flex-col gap-4">

        {/* Title */}
        <h2 className="text-h2">
            Edit Borrow Details
        </h2>

        {/* Dates */}
        <div className="flex gap-4">
          <div className="flex flex-col w-full">
            <label className="text-p">Borrow Date</label>
            <input
              type="date"
              value={borrowDate}
              onChange={(e) => setBorrowDate(e.target.value)}
              className="border rounded-md px-3 py-2"
            />
          </div>

          <div className="flex flex-col w-full">
            <label className="text-p">Return Date</label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="border rounded-md px-3 py-2"
            />
          </div>
        </div>

        {/* User info */}
        <div className="grid grid-cols-3 gap-4 text-p">
          <div>
            <p className="text-gray-500">Name</p>
            <p className="font-semibold">{borrow.borrowerName}</p>
          </div>

          <div>
            <p className="text-gray-500">Email</p>
            <p className="font-semibold">{borrow.email}</p>
          </div>

          <div>
            <p className="text-gray-500">Phone</p>
            <p className="font-semibold">{borrow.phone}</p>
          </div>
        </div>

        {/* Items */}
        <div className="flex flex-col gap-2 border-t pt-3">
          {borrow.items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded"></div>
              <p>
                {item.name} x {item.qty}
              </p>
            </div>
          ))}
        </div>

        {/* Purpose */}
        <div>
          <label className="text-sm">Purpose</label>
          <input
            defaultValue={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="w-full border rounded-md px-3 py-2"
          />
        </div>

        {/* Admin Notes */}
        <div>
          <label className="text-sm">Admin Notes</label>
          <textarea
            defaultValue={borrow.adminNotes}
            className="w-full border rounded-md px-3 py-2"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-between mt-2">
          <button
            onClick={onClose}
            className="border px-6 py-2 rounded-full"
          >
            Cancel
          </button>

        <button
            onClick={handleSave}
            className="bg-yellow-400 px-6 py-2 rounded-full font-semibold"
        >
            Save Changes
        </button>
        </div>

      </div>
    </div>
  );
}