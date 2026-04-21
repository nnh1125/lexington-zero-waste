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
            className="min-h-screen min-w-screen items-center justify-center p-8 text-black flex flex-col px-[6vw] py-[4vh]"
            style={{
                backgroundImage: `url(${bg.src})`,
                backgroundSize: "auto 110%",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}
        >
            <div className="bg-white rounded-3xl shadow-lg max-w-6xl w-full p-12">
                <h1 className="text-3xl text-secondary font-display">
                    Confirm Return
                </h1>

                <p className="text-black mb-8 font-sans">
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
                    <label className="text-lg font-bold mb-4 block">
                        Are any items missing or damaged?
                        <span className="text-red-500">*</span>
                    </label>
                    <div className="flex-col space-x-4">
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
                            <textarea
                                value={issuesDescription}
                                onChange={(e) => setIssuesDescription(e.target.value)}
                                placeholder="Add description"
                                className="w-[19vw] h-[8vh] rounded-[0.5vw] border-2 border-gray-300 mt-[0.5vh] p-3 resize-none"
                            />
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
                    <label className="text-lg font-bold mb-4 block">
                        Have you thoroughly cleaned all items and are they ready for their next use?
                        <span className="text-red-500">*</span>
                    </label>
                    <div className="flex-col space-x-4">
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
                            <textarea
                                value={cleaningDescription}
                                onChange={(e) => setCleaningDescription(e.target.value)}
                                placeholder="Add description"
                                className="w-[19vw] h-[8vh] rounded-[0.5vw] border-2 border-gray-300 p-3 mt-[0.5vh] resize-none"
                            />
                        )}
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-10 mt-8 text-2xl">
                    <button
                        onClick={() => router.back()}
                        className="bg-white font-display text-primary rounded-[50px] border-[3px] max-w-[250px] w-full p-[15px] border-[4px_4px_0_0_#2C3538] cursor-pointer shadow-[4px_4px_0_0_#2C3538]"
                    >
                        Back
                    </button>

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="bg-accent-1 items-center gap-2 font-display text-primary rounded-[50px] border-[2px] border-[3px] max-w-[250px] w-full border-[4px_4px_0_0_#2C3538] shadow-[4px_4px_0_0_#2C3538] cursor-pointer transition-colors"
                    >
                        {loading ? "Submitting..." : "Confirm"}
                    </button>
                </div>
            </div>
        </main>
    );
}
