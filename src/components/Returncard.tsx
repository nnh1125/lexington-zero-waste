"use client";

type Item = {
  id: string;
  name: string;
  qty: number;
  imageUrl?: string;
};

type ReturnCardProps = {
  borrowerName: string;
  borrowedDateText: string;
  returnedDateText: string;
  email: string;
  phone: string;
  items: Item[];
  purpose: string;
  adminNotes: string;
  status: string;
  onApprove: () => void;
};

export default function ReturnCard({
  borrowerName,
  borrowedDateText,
  returnedDateText,
  email,
  phone,
  items,
  purpose,
  adminNotes,
  status,
  onApprove
}: ReturnCardProps) {
  return (
    <div className="w-full sm:w-[85vw] border-2 border-black rounded-xl p-4 sm:p-6 bg-white flex flex-col gap-4">

      {/* Top row */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">

        {/* Name + status */}
        <div className="flex items-center gap-4 flex-wrap">
          <h2 className="font-display text-2xl">{borrowerName}</h2>

          <span className="bg-secondary text-white font-display px-3 py-1 rounded-full">
            {status}
          </span>
        </div>

        {/* Contact + Approve */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-12">

          {/* Contact info */}
          <div className="flex gap-6 sm:gap-10 text-sans">
            <div>
              <p className="text-gray-500 text-sm sm:text-base">Email (preferred)</p>
              <p className="break-all text-sm sm:text-base">{email}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm sm:text-base">Phone</p>
              <p className="text-sm sm:text-base">{phone}</p>
            </div>
          </div>

          {/* Approve button */}
          <button
            onClick={onApprove}
            className="self-start sm:self-auto bg-secondary border-primary shadow-[0_4px_0_0_theme(colors.primary)] text-white px-6 py-2 rounded-full font-display hover:opacity-90 transition">
            Approve
          </button>

        </div>
      </div>

      {/* Borrow + Return dates */}
      <div className="text-sm text-gray-600 flex flex-wrap gap-2">
        <span>Borrow: {borrowedDateText}</span>
        <span className="hidden sm:inline">&nbsp;&nbsp;</span>
        <span>Return: {returnedDateText}</span>
      </div>

      <hr className="border-[#CCCECF]" />

      {/* Content row */}
      <div className="flex flex-col sm:flex-row sm:justify-between gap-4 sm:gap-0">

        {/* Items */}
        <div className="flex flex-col gap-3 w-full sm:w-1/2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">

              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-10 h-10 object-cover rounded shrink-0"
                />
              )}

              <span className="underline">
                {item.name} x {item.qty}
              </span>

            </div>
          ))}
        </div>

        <hr className="block sm:hidden border-[#CCCECF]" />

        {/* Purpose / Notes */}
        <div className="w-full sm:w-1/3 text-sm">
          <p className="text-gray-500">Purpose</p>
          <p className="font-semibold mb-2">{purpose}</p>

          <p className="text-gray-500">Admin notes</p>
          <p>{adminNotes}</p>
        </div>

      </div>

    </div>
  );
}