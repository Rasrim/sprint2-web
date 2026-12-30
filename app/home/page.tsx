"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isRecord } from "../auth-utils";

export default function HomePage() {
  const router = useRouter();
  const [adminName, setAdminName] = useState("");
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const token =
        localStorage.getItem("smartbill_access_token") ??
        sessionStorage.getItem("smartbill_access_token");
      const storedAdmin =
        localStorage.getItem("smartbill_admin") ??
        sessionStorage.getItem("smartbill_admin");

      if (!token || !storedAdmin) {
        router.replace("/login");
        return;
      }

      try {
        const admin: unknown = JSON.parse(storedAdmin);
        if (!isRecord(admin)) {
          throw new Error("Stored admin data is invalid.");
        }
        setAdminName(typeof admin.name === "string" ? admin.name : "Admin");
        setIsChecking(false);
      } catch {
        localStorage.removeItem("smartbill_access_token");
        localStorage.removeItem("smartbill_admin");
        sessionStorage.removeItem("smartbill_access_token");
        sessionStorage.removeItem("smartbill_admin");
        router.replace("/login");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("smartbill_access_token");
    localStorage.removeItem("smartbill_admin");
    sessionStorage.removeItem("smartbill_access_token");
    sessionStorage.removeItem("smartbill_admin");
    router.replace("/login");
  }

  if (isChecking) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">
          Opening your SmartBill workspace…
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/home" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50">
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className="h-8 w-8 p-1 text-teal-700"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21.5v19h30v-19M6.5 15.5 10.8 8h26.4l4.3 7.5" />
                <path d="M6.5 15.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5H6.5Z" />
              </svg>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-800">
              Smart<span className="text-teal-700">Bill</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {adminName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:border-teal-700 hover:text-teal-700"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div>
          <p className="text-sm font-semibold text-teal-700">
            HARDWARE SHOP MANAGEMENT
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-800">
            Welcome, {adminName}
          </h1>
          <p className="mt-2 text-slate-500">
            Your SmartBill workspace is ready.
          </p>
        </div>

        <div className="mt-10 grid min-h-72 place-items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="max-w-md">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-teal-50 text-teal-700">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-7 w-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </div>
            <h2 className="mt-5 text-lg font-bold text-slate-800">
              Your dashboard is empty
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Sales, inventory, and shop activity will appear here as you start
              using SmartBill.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
