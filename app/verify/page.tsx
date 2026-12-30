"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { VerificationForm } from "../components/verification-form";
import type { VerificationPurpose } from "../auth-utils";

function isVerificationPurpose(value: string | null): value is VerificationPurpose {
  return (
    value === "LOGIN" ||
    value === "REGISTRATION" ||
    value === "PASSWORD_RESET"
  );
}

function VerifyContent() {
  const searchParams = useSearchParams();
  const purposeValue = searchParams.get("purpose");
  const challengeId = searchParams.get("challengeId");
  const destination = searchParams.get("destination");
  const purpose = isVerificationPurpose(purposeValue) ? purposeValue : null;
  const resendAfterSeconds = Number(searchParams.get("resendAfterSeconds"));
  const remember = searchParams.get("remember") !== "false";

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <section
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-slate-100 bg-white px-6 py-8 shadow-xl shadow-slate-900/10 sm:px-9 sm:py-9"
        aria-labelledby={purpose ? "verification-title" : undefined}
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-teal-700" />
        {purpose && challengeId && destination ? (
          <VerificationForm
            purpose={purpose}
            challengeId={challengeId}
            destination={destination}
            resendAfterSeconds={
              Number.isFinite(resendAfterSeconds) && resendAfterSeconds > 0
                ? resendAfterSeconds
                : 45
            }
            remember={remember}
          />
        ) : (
          <div className="py-8 text-center">
            <h1 className="text-xl font-bold text-slate-800">
              Verification session unavailable
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Start the request again to get a new verification code.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex font-semibold text-teal-700 hover:underline"
            >
              Back to login
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}

function VerifyFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <p className="text-sm text-slate-500">Loading verification…</p>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<VerifyFallback />}>
      <VerifyContent />
    </Suspense>
  );
}
