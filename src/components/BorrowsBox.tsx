import { useRouter } from "next/navigation";

type ItemType = {
  dishwareId: string;
  dishware: {
    name: string;
    primaryImageUrl?: string | null;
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

export default function BorrowsBox({ items, pickupAt, returnDueAt }: BorrowsBoxProps) {
  const router = useRouter();

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4 py-4 px-8 border-2 border-gray-300 rounded-lg">

        {/* Dates + Button */}
        <div className="flex justify-between items-center text-black">
          <div>
            <p>Pick up after 12pm</p>
            <p className="font-display text-btn mt-2">{formatDate(pickupAt)}</p>
          </div>

          <div>
            <p>Return before 12pm</p>
            <p className="font-display text-btn mt-2">{formatDate(returnDueAt)}</p>
          </div>

          <button
            className="px-8 pt-2 rounded-full border-2 border-primary text-btn text-primary inline-flex items-center justify-center"
            style={{ boxShadow: "5px 5px 0 var(--neutral-dark)" }}
          >
            Cancel Borrow
          </button>
        </div>

        <hr className="border-t border-gray-300" />

        {/* Items */}
        <div>
          {items?.map((item) => (
            <div className="flex flex-row gap-3 text-black underline items-center" key={item.dishwareId}>
              {item.dishware.primaryImageUrl && (
                <img
                  className="w-auto max-h-[5vh] object-cover rounded-md"
                  src={item.dishware.primaryImageUrl}
                  alt={item.dishware.name}
                />
              )}
              <h2>{item.dishware.name} x {item.qtyRequested}</h2>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}