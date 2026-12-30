"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  getVerificationUrl,
  postAuth,
  validateEmail,
} from "../auth-utils";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const validationError = validateEmail(email) ?? "";
    setEmailError(validationError);
    if (validationError) return;

    setIsLoading(true);
    try {
      const response = await postAuth("forgot-password", {
        email: email.trim(),
      });
      router.push(getVerificationUrl("PASSWORD_RESET", response));
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the SmartBill server.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <section
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-slate-100 bg-white px-6 py-9 shadow-xl shadow-slate-900/10 sm:px-9"
        aria-labelledby="forgot-title"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-teal-700" />
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-teal-50 text-teal-700 ring-4 ring-teal-100">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-8 w-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6M12 13v3m0 1.5v.01" />
          </svg>
        </div>

        <div className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-bold tracking-wide text-slate-600">
          <span className="text-teal-700">SMARTBILL</span>
          <span className="text-slate-400">•</span>
          ACCOUNT RECOVERY
        </div>
        <h1
          id="forgot-title"
          className="text-center text-2xl font-bold tracking-tight text-slate-800"
        >
          Forgot your password?
        </h1>
        <p className="mx-auto mt-2 max-w-xs text-center text-sm leading-relaxed text-slate-600">
          Enter your admin email and we&apos;ll send a code to reset your
          password.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label
            htmlFor="email"
            className="mb-2 mt-7 block text-sm font-semibold text-slate-700"
          >
            Admin email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            required
            maxLength={255}
            onChange={(event) => {
              setEmail(event.target.value);
              if (emailError) {
                setEmailError(validateEmail(event.target.value) ?? "");
              }
            }}
            onBlur={() => setEmailError(validateEmail(email) ?? "")}
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "email-error" : undefined}
            className={`h-12 w-full rounded-lg border bg-slate-50 px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-teal-700/10 ${
              emailError
                ? "border-red-400 focus:border-red-500"
                : "border-slate-200 focus:border-teal-600"
            }`}
          />
          {emailError && (
            <p id="email-error" className="mt-1.5 text-xs text-red-700" role="alert">
              {emailError}
            </p>
          )}

          {message && (
            <p className="mt-3 text-sm text-red-700" role="alert">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-bold text-white shadow-md shadow-teal-900/10 transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-70"
          >
            {isLoading ? "Sending code..." : "Send reset code"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link href="/login" className="font-bold text-teal-700 hover:underline">
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}
