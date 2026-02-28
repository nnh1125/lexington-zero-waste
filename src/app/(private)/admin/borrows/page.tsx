"use client";

import { useState } from "react";
import BorrowCard, { BorrowRecord } from "./card";

const mockBorrows: BorrowRecord[] = [
   {
    id: "b1", borrowerName: "Jane Doe", 
    status: "Current", 
    borrowedDateText: "Oct 1, 2025", 
    returnedDateText: "N/A", 
    email: "example@email.com", 
    phone: "(123) 465 - 7890", 
    items: [ { id: "i1", name: "Ceramic Plates", qty: 10 }, 
        { id: "i2", name: "5 Gallon Beverage Dispenser", qty: 1 }, 
        { id: "i3", name: "Ceramic Plates", qty: 10 }, ], 
        purpose: "Birthday party", adminNotes: "None", 
    },
   {
    id: "b2",
    borrowerName: "Jane Doe",
    status: "Current",
    borrowedDateText: "Oct 1, 2025",
    returnedDateText: "N/A",
    email: "example@email.com",
    phone: "(123) 465 - 7890",
    items: [
      { id: "i1", name: "Ceramic Plates", qty: 10 },
      { id: "i2", name: "5 Gallon Beverage Dispenser", qty: 1 },
    ],
    purpose: "Birthday party",
    adminNotes: "None",
  },
   {
    id: "b3",
    borrowerName: "Jane Doe",
    status: "Current",
    borrowedDateText: "Oct 1, 2025",
    returnedDateText: "N/A",
    email: "example@email.com",
    phone: "(123) 465 - 7890",
    items: [
      { id: "i1", name: "Ceramic Plates", qty: 10 },
      { id: "i2", name: "5 Gallon Beverage Dispenser", qty: 1 },
    ],
    purpose: "Birthday party",
    adminNotes: "None",
  },
];

export default function TrackBorrowsCardsSection() {
  const [editing, setEditing] = useState<BorrowRecord | null>(null);

  return (
    <div className="flex flex-col ml-[8vw] mt-[4vh] mb-[4vh] gap-[2.2vh] w-full">
      {mockBorrows.map((b) => (
        <BorrowCard key={b.id} borrow={b} onEdit={(x) => setEditing(x)} />
      ))}

    </div>
  );
}