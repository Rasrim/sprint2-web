"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

function StoreIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="mx-auto mb-4 h-20 w-20 rounded-2xl bg-teal-50 p-3 text-teal-700"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21.5v19h30v-19" />
      <path d="M6.5 15.5 10.8 8h26.4l4.3 7.5" />
      <path d="M6.5 15.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5H6.5Z" />
      <path d="M14 40.5V29h9v11.5M26 29h7v5h-7z" />
    </svg>
  );
}

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setTimeout(() => router.replace("/register"), 2400);
    return () => window.clearTimeout(timer);
  }, [router]);

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-9 bg-slate-50 text-teal-700"
      aria-label="SmartBill loading"
    >
      <div className="text-center">
        <StoreIcon />
        <div className="text-3xl font-extrabold tracking-tight text-slate-800">
          Smart<span className="text-teal-700">Bill</span>
        </div>
        <p className="mt-2 text-xs font-bold tracking-[0.16em] text-slate-500">
          HARDWARE SHOP MANAGEMENT
        </p>
      </div>
      <div className="h-1 w-44 overflow-hidden rounded-full bg-teal-100">
        <div className="h-full w-2/5 animate-pulse rounded-full bg-teal-700" />
      </div>
    </main>
  );
}
