import { useEffect } from "react";
import { BorrowRecord } from "@/components/BorrowsCard";

type ApproveModalProps = {
  borrow: BorrowRecord;
  onClose: () => void;
  onConfirm: () => void;
  isApproving?: boolean;
};

export default function ApproveModal({
  borrow,
  onClose,
  onConfirm,
  isApproving = false,
}: ApproveModalProps) {

    useEffect(() => {
        document.body.style.overflow = "hidden";

        return () => {
        document.body.style.overflow = "auto";
    };
}, []);

const formatStatus = (value: boolean, notes?: string) => {
  const status = value ? "Yes" : "No";
  return notes ? `${status}: ${notes}` : status;
};

console.log("borrow object:", borrow); 
console.log("clean:", borrow.returnIsClean); 
console.log("issues:", borrow.returnHasIssues);

  return (
    <div className="fixed inset-0 bg-[#00000040] flex items-center justify-center z-50">

      <div className="flex flex-col bg-white w-[628px] rounded-[20px] p-[40px] gap-[20px] border-[#CCCECF] shadow-[0_0_4px_rgba(17,21,22,0.25)]">

        <h1 className="text-[40px] gap-[20px] w-[500px] font-medium leading-[100%] font-display">
          Approve This Return?
        </h1>

        <hr className="border-[#CCCECF]"/>

        <div className="flex flex-col gap-[20px]">
          {borrow.items.map((item) => (
            <div key={item.id} className="flex items-center gap-[10px]">
              {item.imageUrl && (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-10 h-10 rounded object-cover"
                />
              )}

              <span className="underline font-sans text-[20px] leading-[100%] ">
                {item.name} x {item.qty}
              </span>
            </div>
          ))}
        </div>

        <hr className="border-[#CCCECF] " />

        <div className="flex gap-[50px]">
          <div className="flex flex-col gap-[5px]">
            <p className="text-gray-30 font-sans">Borrow Date</p>
            <p className="font-bold font-sans">{borrow.borrowedDateText}</p>
          </div>

          <div className="flex flex-col gap-[5px]">
            <p className="text-gray-30 font-sans">Return Date</p>
            <p className=" font-bold font-sans">{borrow.returnedDateText}</p>
          </div>
        </div>

        <hr className="border-[#CCCECF] " />

        <div className="flex flex-col gap-[10px]">
          <div className="flex flex-col gap-[5px]">
            <p className="font-sans font-bold">Are any items missing or damaged?
              <span className="text-red-500 ml-1">*</span>
            </p>
            <p className="font-sans">
              {formatStatus(borrow.returnHasIssues, borrow.damagedNotes)}
            </p>
          </div>

          <div className="flex flex-col gap-[5px]">
            <p className="font-sans font-bold">
              Have you thoroughly cleaned all items and are they ready for their next use?
              <span className="text-red-500 ml-1">*</span>
              </p>
            <p className="font-sans">
              {formatStatus(borrow.returnIsClean, borrow.cleanNotes)}
            </p>
          </div>
        </div>

        <hr className="border-[#CCCECF] " />

        <div className="flex gap-[20px] w-[548px] h-[45px]">

          <button
            type="button"
            disabled={isApproving}
            onClick={onClose}
            className="border-2 font-display border-primary shadow-[0_4px_0_0_theme(colors.primary)] disabled:cursor-not-allowed
            px-6 py-2 rounded-full w-full hover:bg-gray-200 transition"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isApproving}
            onClick={onConfirm}
            className="bg-accent-1 text-black px-6 py-2 border-2 border-primary shadow-[0_4px_0_0_theme(colors.primary)]
            rounded-full w-full font-display hover:bg-secondary transition"
          >
            {isApproving ? "Approving..." : "Approve"}
          </button>

        </div>

      </div>
    </div>
  );
}
