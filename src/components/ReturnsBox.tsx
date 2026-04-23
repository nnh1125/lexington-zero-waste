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
  
  const router = useRouter();
  const isOverdue = isDateOverdue(returnDueAt);
  const isMobile = useMediaQuery({ query: '(max-width: 768px)' });

  const now = new Date();
  const pickupDate = new Date(pickupAt);
  const returnDueDate = new Date(returnDueAt);

  const showCheckmark = status === "active";

  console.log("Return due date:", returnDueDate);
  console.log("Current date:", now);
  console.log("Is overdue:", isOverdue);
  return (
    <div className="w-full">
      <div 
        className={`w-full text-black bg-white rounded-[20px] p-[20px] border mb-6 ${
          isOverdue ? "border-red-600" : "border-gray-300"
        }`}
        style={{ boxShadow: "0 0 4px 0 #CCCECF" }}
      >
        {/* Dates + Button */}
        <div className={isMobile ? "flex flex-col justify-between items-start" : "flex justify-between items-start mb-6"}>
          <div className={isMobile ? "w-full flex justify-between" : "grid grid-cols-2 gap-4 w-full"}>
            <div>
              <p className="text-sm text-gray-600 font-sans mb-1">Pick up after 12pm</p>
              <p className="text-2xl font-Rokkit font-semibold">
                {pickupDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                {showCheckmark && (
                  <img src={checkIcon.src} alt="" className="ml-2 w-6 h-6 inline-block" />
                )}
              </p>
            </div>
          
            <div>
              <p className="text-sm text-gray-600 font-sans mb-1">Return before 12pm</p>
              <p className="text-2xl font-sans font-semibold">
                {returnDueDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                {isOverdue && (
                  <span className="ml-3 text-red-600 text-sm font-sans font-bold">Overdue</span>
                )}
              </p>
            </div>
          </div>

          <div className={isMobile ? "w-full flex justify-center mt-6 mb-6" : "ml-6"}>
            <button
              className="inline-flex items-center justify-center text-white font-display h-[59px] w-[263px] rounded-[50px] bg-[#037C57] text-2xl hover:bg-[#1E4A21] transition-colors"
              style={{ border: "2px solid #08455A", boxShadow: "4px 4px 0 0 #08455A" }}
              onClick={() => router.push(`/user/return/confirm/${borrowId}`)}
            >
              Mark Returned
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex flex-col space-y-4 pb-5 pt-5 border-t">
          {items?.map((item) => (
            <div key={item.dishwareId} className="flex items-center gap-4">
              <img
                src={item.dishware.primaryImageUrl || "/placeholder.png"}
                alt={item.dishware.name}
                className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5"
                style={{ boxShadow: "0px 0px 4px 0px rgba(17, 21, 22, 0.25)" }}
              />
              <Link
                href={`/user/borrow/items/${item.dishwareId}`}
                className="underline"
              >
                {item.dishware.name} x {item.qtyRequested}
              </Link>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}