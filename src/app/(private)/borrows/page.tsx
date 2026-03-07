"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function BorrowsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/user/borrow-history");
  }, [router]);

  return null;
}
