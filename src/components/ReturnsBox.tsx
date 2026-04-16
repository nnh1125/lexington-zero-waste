import checkIcon from "@/assets/check.svg";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMediaQuery } from 'react-responsive';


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

export default function ReturnsBox({ borrowId, items, pickupAt, returnDueAt }: BorrowsBoxProps) {
  const returnDueDate = new Date(returnDueAt);
  const now = new Date();
  const router = useRouter();
  const isOverdue = isDateOverdue(returnDueAt);
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  console.log("Return due date:", returnDueDate);
  console.log("Current date:", now);
  console.log("Is overdue:", isOverdue);
  return (
    <div className="w-full">
      <div className={`flex flex-col gap-4 py-4 px-8 border-2 ${isOverdue ? "border-red-500" : "border-gray-300"} rounded-lg`}>
        {/* Dates + Button */}
        <div className="flex justify-between items-center text-black">
          <div>
            <p>Pick up after 12pm</p>
            <div className="flex flex-row gap-2">
              <p className="font-sans text-3xl text-gray-400">{formatDate(pickupAt)}</p>
              <img src={checkIcon.src} alt="Check" />
            </div>
          </div>

          <div>
            <p>Return before 12pm</p>
            <div className="flex flex-row gap-4">
              <p className="font-display text-btn">{formatDate(returnDueAt)} </p>
              <p className={`${isOverdue ? "text-red-500" : "text-black"} text-sub font-bold`}>{isOverdue ? "Overdue" : ""}</p>
            </div>
          </div>

          <button
            className="px-8 pt-2 rounded-full border-2 border-primary text-btn text-white bg-[var(--secondary-1)] inline-flex items-center justify-center"
            style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
            onClick={() => router.push(`/user/return/confirm/${borrowId}`)}
          >
            Mark Returned
          </button>
        </div>

        <hr className="border-t border-gray-300" />

        {/* Items */}
        {items?.map((item) => (
          <div className="flex flex-col gap-3 text-black" key={item.dishwareId}>
            <div className="flex flex-row gap-3 text-black underline items-center" key={item.dishwareId}>
              {item.dishware.primaryImageUrl && (
                <img
                  className="w-auto max-h-[5vh] object-cover rounded-md"
                  src={item.dishware.primaryImageUrl}
                  alt={item.dishware.name}
                />
              )}
             <Link
                key={item.dishwareId}
                href={`/user/borrow/items/${item.dishwareId}`}
              >
                {item.dishware.name} x {item.qtyRequested}
              </Link>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}