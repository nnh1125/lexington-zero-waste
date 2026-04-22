"use client";

import { useState, useEffect } from "react";
import ReturnCard from "@/components/Returncard";
import { BorrowRecord } from "@/components/BorrowsCard";
import bg from "./Green_Utensils.svg";
import ApproveModal from "./approval";


type ApiBorrowItem = {
  id: string;
  qtyRequested: number;
  dishware?: { id?: string; name?: string; primaryImageUrl?: string } | null;
};

type ApiBorrow = {
  id: string;
  pickupAt: string;
  returnDueAt: string;
  status: string;
  returnedAt?: string | null;
  notes?: string;
  user?: { name?: string; email?: string; phone?: string };
  items: ApiBorrowItem[];
  returnIsClean?: boolean | null;
  returnHasIssues?: boolean | null;
  cleanNotes?: string | null;
  damagedNotes?: string | null
};

export default function TrackBorrowsCardsSection() {
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [borrowStartDate, setBorrowStartDate] = useState("");
  const [borrowEndDate, setBorrowEndDate] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedBorrow, setSelectedBorrow] = useState<BorrowRecord | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [isApproving, setIsApproving] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  async function fetchBorrows() {
    try {
      const params = new URLSearchParams();

      params.append("page", currentPage.toString());
      params.append("limit", itemsPerPage.toString());
      params.append("status", "returned");
      params.append("sortOrder", sortOrder);

      if (searchTerm) params.append("borrowerName", searchTerm);
      if (borrowStartDate) params.append("borrowStartDate", borrowStartDate);
      if (borrowEndDate) params.append("borrowEndDate", borrowEndDate);

      const res = await fetch(`/api/borrows?${params.toString()}`);
      const responseData = await res.json();

      const data = Array.isArray(responseData)
        ? responseData
        : responseData.borrows;

      const totalP = responseData.totalPages || 1;
      setTotalPages(totalP);

      const formatted: BorrowRecord[] = data
      .filter((b: ApiBorrow) => b.status?.toLowerCase() === "returned")
      .map((b: ApiBorrow) => ({
        id: b.id,
        borrowerName: b.user?.name ?? "Unknown",
        status: "Returned",
        borrowedDateText: new Date(b.pickupAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
        returnedDateText: b.returnDueAt
        ? new Date(b.returnDueAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
        : "N/A",
        email: b.user?.email ?? "",
        phone: b.user?.phone ?? "",
        items: b.items.map((i: ApiBorrowItem) => ({
          id: i.id,
          dishwareId: i.dishware?.id ?? "",
          name: i.dishware?.name ?? "Unknown Item",
          qty: i.qtyRequested,
          imageUrl: i.dishware?.primaryImageUrl,
        })),
        purpose: b.notes ?? "",
        adminNotes: "",
        returnIsClean: b.returnIsClean ?? false,
        returnHasIssues: b.returnHasIssues ?? false,
        cleanNotes: b.cleanNotes ?? "",
        damagedNotes: b.damagedNotes ?? "",
      }));

      setBorrows(formatted);
    } catch (err) {
      console.error("Fetch borrows failed:", err);
    }
  }

  useEffect(() => {
    fetchBorrows();
  }, [sortOrder, borrowStartDate, borrowEndDate, currentPage]);

  const numberOfPages = Array.from({ length: totalPages }, (_, i) => i + 1);

  function handleApproveClick(borrow: BorrowRecord) {
    setSelectedBorrow(borrow);
    setShowApproveModal(true);
  }

  async function handleApproveConfirm() {
    if (!selectedBorrow || isApproving) return;

    const borrowToApprove = selectedBorrow;

    try {
      setIsApproving(true);
      setShowApproveModal(false);
      setSelectedBorrow(null);
      setBorrows((current) => current.filter((borrow) => borrow.id !== borrowToApprove.id));

      const res = await fetch(`/api/borrows/${borrowToApprove.id}/returns`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || errorData?.details || "Failed to approve return");
      }
      const updatedBorrow = await res.json().catch(() => null);
      if (updatedBorrow?.status !== "completed") {
        throw new Error("Borrow was not marked completed in the backend");
      }

      await fetchBorrows();
    } catch (err) {
      console.error("Approve return failed:", err);
      await fetchBorrows();
      window.alert("The return could not be approved. Please try again.");
    } finally {
      setIsApproving(false);
    }
  }

  return (
    <div
      className="min-h-screen w-screen overflow-x-hidden flex bg-cover bg-center items-center justify-center flex-col"
      style={{ backgroundImage: `url(${bg.src})` }}
      >
      {borrows.length > 0 && (
        <div className="flex flex-col w-full px-4 sm:w-[85vw] sm:px-0">
          <h1 className="font-display text-2xl leading-normal text-black mt-[2vh]">
            Returns Pending Approval
          </h1>
        </div>
      )}

      {/* RETURN CARDS */}
      <div className="flex flex-col px-4 sm:px-0 sm:w-[85vw] mb-[4vh] gap-[2.2vh] items-center justify-center">
        {borrows.length > 0 ? (
        borrows.map((b) => (
        <ReturnCard
          key={b.id}
          {...b}
          onApprove={() => handleApproveClick(b)}
        />
        ))
      ) : (
      <p className="text-gray-500 mt-10">No returns found.</p>
      )}
      </div>

      {/* PAGINATION */}
      {borrows.length > 0 && (
        <div className="font-sans mb-[5vh] px-4 sm:px-0">
          <div className="flex items-center justify-center gap-2 sm:gap-6 text-lg flex-wrap">
            <button
              className="disabled:opacity-30 cursor-pointer font-bold hover:text-secondary transition-colors"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              &lt; Previous
            </button>

            <div className="flex items-center gap-1 sm:gap-3 flex-wrap justify-center">
              {numberOfPages.map((page) => (
                <button
                  key={page}
                  className={`px-3 sm:px-4 py-2 rounded-md transition-all ${
                    currentPage === page
                      ? "bg-black text-white scale-110 shadow-md"
                      : "text-black hover:bg-gray-200"
                  }`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              className="disabled:opacity-30 cursor-pointer font-bold hover:text-secondary transition-colors"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Next &gt;
            </button>
          </div>
        </div>
      )}

      {showApproveModal && selectedBorrow && (
      <ApproveModal
        borrow={selectedBorrow}
        isApproving={isApproving}
        onClose={() => {
          if (isApproving) return;
          setShowApproveModal(false);
          setSelectedBorrow(null);
        }}
        onConfirm={handleApproveConfirm}
      />
    )}
    </div>
  );
}
