"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface DashboardRedirectProps {
  targetUrl: string;
}

export default function DashboardRedirect({ targetUrl }: DashboardRedirectProps) {
  const router = useRouter();

  useEffect(() => {
    // Immediate client-side redirect
    router.push(targetUrl);
    router.refresh();
  }, [targetUrl, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-neutral-dark">Redirecting...</p>
      </div>
    </div>
  );
}
