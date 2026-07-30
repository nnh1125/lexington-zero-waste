"use client";

import { useEffect, useState } from "react";

type DishwareImage = {
    name: string;
    primaryImageUrl?: string | null;
    imageUrls?: string[];
};

type BorrowItemWithDishware = {
    id: string;
    qtyRequested: number;
    dishware?: DishwareImage;
};

type BorrowWithItems = {
    id: string;
    items: BorrowItemWithDishware[];
};
import { useRouter, useParams } from "next/navigation";

import bg from "../../../../page_background.png";
import plates from "../../plates.png";

export default function Page() {
    const router = useRouter();
    const params = useParams();
    const borrowId = params.borrowId as string;

    const [borrow, setBorrow] = useState<BorrowWithItems | null>(null);
    const [hasIssues, setHasIssues] = useState<boolean | null>(null);
    const [isClean, setIsClean] = useState<boolean | null>(null);
    const [loading, setLoading] = useState(false);
    const [issuesDescription, setIssuesDescription] = useState("");
    const [cleaningDescription, setCleaningDescription] = useState("");

    useEffect(() => {
        async function fetchBorrow() {
            const res = await fetch(`/api/borrows/${borrowId}`);
            if (!res.ok) {
                setBorrow(null);
                return;
            }
            const data = await res.json();
            setBorrow(data);
        }

        if (borrowId) fetchBorrow();
    }, [borrowId]);

    const handleSubmit = async () => {
        if (hasIssues === null || isClean === null) {
            alert("Please answer all required questions.");
            return;
        }

        setLoading(true);

        try {
            const res = await fetch(`/api/borrows/${borrowId}/returns`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    hasIssues, 
                    isClean, 
                    issuesDescription: hasIssues ? issuesDescription : "", 
                    cleaningDescription: isClean === false ? cleaningDescription : ""
                }), 
            });

            if (res.ok) {
            router.push("/user"); 
            } else {
                // 1. Try to get the error message from the server response
                const errorData = await res.json().catch(() => ({}));
                const errorMessage = errorData.error || errorData.message || "Something went wrong.";
                
                // 2. Alert the user
                alert(`Error: ${errorMessage}`);
                
                // 3. Optional: Only log in development to satisfy the linter
                if (process.env.NODE_ENV === 'development') {
                    console.error("API Error:", errorData);
                }
            }
        } catch (err) {
            console.error("Network/Fetch Error:", err);
            alert("Failed to connect to the server.");
        } finally {
            setLoading(false);
            router.push("/user?confirmed=return"); 
        }
    };

    if (!borrow) return null;

    return (
        <main
            className="flex min-h-screen w-full items-center justify-center px-4 py-6 text-black sm:px-6 sm:py-8 lg:px-[6vw] lg:py-[4vh]"
            style={{
                backgroundImage: `url(${bg.src})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}
        >
            <div className="w-full max-w-6xl rounded-3xl bg-white p-6 shadow-lg sm:p-8 lg:p-12">
                <h1 className="font-display text-[30px] text-secondary sm:text-3xl">
                    Confirm Return
                </h1>

                <p className="mb-8 font-sans text-black">
                    Please complete this form after you have returned your items in person.
                </p>

                {/* Items List */}
                <div className="space-y-4 mb-8 pb-5 pt-5 border-t border-b">
                    {borrow.items.map((item: BorrowItemWithDishware) => (
                        <div key={item.id} className="flex items-center gap-4">
                            <img
                                src={
                                    item.dishware?.primaryImageUrl ||
                                    item.dishware?.imageUrls?.[0] ||
                                    plates.src
                                }
                                alt={item.dishware?.name}
                                className="w-[50px] h-[50px] object-cover rounded-[10px] border border-[#CCCECF] p-0.5"
                                style={{ boxShadow: '0px 0px 4px 0px rgba(17, 21, 22, 0.25)' }}
                            />
                            <div>
                                <h3 className="font-sans">
                                    {item.dishware?.name} x {item.qtyRequested}
                                </h3>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Question 1 */}
                <div className="mb-8">
                    <label className="mb-4 block text-lg font-bold">
                        Are any items missing or damaged?
                        <span className="text-red-500">*</span>
                    </label>
                    <div className="flex flex-col gap-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                checked={hasIssues === true}
                                onChange={() => setHasIssues(true)}
                                className="w-5 h-5"
                            />
                            <span>Yes</span>
                        </label>
                        {hasIssues === true && (
                            <>
                            <p className="text-sm text-gray-600">
                            Please contact the LexShareWare volunteer about this item so they can alert any future borrower. 
                            LexShareWare may charge you for the broken or missing item. 
                            Repeated missing or broken items may result in suspension of borrowing privileges.
                            </p>

                            <p className="text-sm text-gray-600">
                            Describe the issue further here:
                            </p>
                            <textarea
                                value={issuesDescription}
                                onChange={(e) => setIssuesDescription(e.target.value)}
                                placeholder="Add description"
                                className="mt-1 min-h-[110px] w-full max-w-[420px] rounded-xl border-2 border-gray-300 p-3 resize-none"
                            />
                            </>
                        )}
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                checked={hasIssues === false}
                                onChange={() => setHasIssues(false)}
                                className="w-5 h-5"
                            />
                            <span>No</span>
                        </label>
                    </div>
                </div>

                {/* Question 2 */}
                <div className="mb-10">
                    <label className="mb-4 block text-lg font-bold">
                        Have you thoroughly cleaned all items and are they ready for their next use?
                        <span className="text-red-500">*</span>
                    </label>
                    <div className="flex flex-col gap-3">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                checked={isClean === true}
                                onChange={() => setIsClean(true)}
                                className="w-5 h-5"
                            />
                            <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="radio"
                                checked={isClean === false}
                                onChange={() => setIsClean(false)}
                                className="w-5 h-5"
                            />
                            <span>No</span>
                        </label>
                        {isClean === false && (
                            <>
                            <p className="text-sm text-gray-600">
                            Please clean this item before returning so it will be ready for the next borrower. 
                            Contact the LexShareWare volunteer if you need to reschedule drop-off.
                            </p>

                            <p className="text-sm text-gray-600">
                            If you&apos;re unable to clean the item, please let us know why:
                            </p>
                            <textarea
                                value={cleaningDescription}
                                onChange={(e) => setCleaningDescription(e.target.value)}
                                placeholder="Add description"
                                className="mt-1 min-h-[110px] w-full max-w-[420px] rounded-xl border-2 border-gray-300 p-3 resize-none"
                            />
                            </>
                        )}
                    </div>
                </div>

                {/* Buttons */}
                <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:justify-end sm:gap-6">
                    <button
                        onClick={() => router.back()}
                        className="w-full rounded-[50px] border-[3px] bg-white p-[15px] text-btn text-primary shadow-[4px_4px_0_0_#2C3538] sm:max-w-[250px]"
                    >
                        Back
                    </button>

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full rounded-[50px] border-[3px] bg-accent-1 text-btn text-primary shadow-[4px_4px_0_0_#2C3538] transition-colors sm:max-w-[250px]"
                    >
                        {loading ? "Submitting..." : "Confirm"}
                    </button>
                </div>
            </div>
        </main>
    );
}
