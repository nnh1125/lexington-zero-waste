import Image from "next/image";

type ItemType = {
  dishwareId: string;
  dishware: {
    name: string;
  };
  qtyRequested: number;
}

interface BorrowsBoxProps {
  items?: ItemType[];
  pickupAt: string;
  returnDueAt: string;
}

function formatDate(timestamp: string | Date): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function isDateOverdue(date: string) {
  const due = new Date(date);
  const today = new Date();

  due.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return due < today;
}

export default function ReturnsBox({ items, pickupAt, returnDueAt }: BorrowsBoxProps) {
  const returnDueDate = new Date(returnDueAt);
  const now = new Date();
  // const isOverdue = new Date(returnDueAt) < now

  const isOverdue = isDateOverdue(returnDueAt);
  console.log("Return due date:", returnDueDate);
  console.log("Current date:", now);
  console.log("Is overdue:", isOverdue);
  return (
    <div className="w-full">
      <div className={`flex flex-col gap-4 py-4 px-8 border-2 ${isOverdue ? "border-red-500" : "border-gray-300"} rounded-md`}>
        {/* Dates + Button */}
        <div className="flex justify-between items-center text-black">
          <div>
            <p>Pick up after 12pm</p>
            <p>{formatDate(pickupAt)}</p>
          </div>

          <div>
            <p>Return before 12pm</p>
            <p className={`${isOverdue ? "text-red-500" : "text-black"} text-32px font-[var(--font-weight-regular)]`}>{formatDate(returnDueAt)} {isOverdue ? "Overdue" : ""}</p>
          </div>

          <button
            className="px-8 pt-2 rounded-full border-2 border-primary text-btn text-white bg-[var(--secondary-1)] inline-flex items-center justify-center"
            style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
          >
            Mark Returned
          </button>
        </div>

        <hr className="border-t border-gray-300" />

        {/* Items */}
        {items?.map((item) => (
          <div className="flex flex-col gap-3 text-black" key={item.dishwareId}>
            <h2>{item.dishware.name}</h2>
            <p>{item.qtyRequested} x</p>
          </div>
        ))}

      </div>
    </div>
  );
}