"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  postAuth,
  saveLogin,
  isRecord,
  validatePassword,
  type VerificationPurpose,
} from "../auth-utils";

type VerificationFormProps = {
  purpose: VerificationPurpose;
  challengeId: string;
  destination: string;
  resendAfterSeconds: number;
  remember: boolean;
};

function StoreIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="h-4 w-4 text-teal-700"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 21.5v19h30v-19M6.5 15.5 10.8 8h26.4l4.3 7.5" />
      <path d="M6.5 15.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5H6.5Z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className="h-12 w-12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M24 4 39 10v11c0 10-6.2 18.2-15 23-8.8-4.8-15-13-15-23V10L24 4Z" />
      <path d="m17 24 5 5 10-11" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2" />
    </svg>
  );
}

function getPurposeCopy(purpose: VerificationPurpose) {
  switch (purpose) {
    case "REGISTRATION":
      return {
        title: "Verify Your Email",
        description:
          "Enter the 6-digit code sent to the email address for your new admin account.",
        info: "Your shop and admin account will be created after email verification.",
      };
    case "PASSWORD_RESET":
      return {
        title: "Reset Your Password",
        description:
          "If this email belongs to an admin account, a 6-digit reset code has been sent.",
        info: "Enter the code and choose a new password for your account.",
      };
    case "LOGIN":
      return {
        title: "Verify Your Identity",
        description:
          "Enter the 6-digit security code sent to your authorized email.",
        info: "Enter the temporary security code to finish signing in.",
      };
  }
}

function getChangePath(purpose: VerificationPurpose) {
  if (purpose === "REGISTRATION") return "/register";
  if (purpose === "PASSWORD_RESET") return "/forgot-password";
  return "/login";
}

export function VerificationForm({
  purpose,
  challengeId,
  destination,
  resendAfterSeconds,
  remember,
}: VerificationFormProps) {
  const router = useRouter();
  const copy = getPurposeCopy(purpose);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resendSeconds, setResendSeconds] = useState(resendAfterSeconds);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const codeInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    codeInput.current?.focus();
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(
      () => setResendSeconds((seconds) => Math.max(0, seconds - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit verification code.");
      return;
    }

    if (purpose === "PASSWORD_RESET") {
      const nextPasswordError = validatePassword(newPassword) ?? "";
      const nextConfirmError =
        confirmPassword === newPassword ? "" : "Passwords do not match.";
      setPasswordError(nextPasswordError);
      setConfirmError(nextConfirmError);
      if (nextPasswordError || nextConfirmError) return;
    }

    setIsLoading(true);
    try {
      const path =
        purpose === "REGISTRATION"
          ? "register/verify"
          : purpose === "PASSWORD_RESET"
            ? "reset-password"
            : "login/verify";
      const payload: Record<string, string> = { challengeId, code };
      if (purpose === "PASSWORD_RESET") {
        payload.password = newPassword;
      }
      const response = await postAuth(path, payload);

      if (purpose === "LOGIN") {
        if (
          typeof response.accessToken !== "string" ||
          !isRecord(response.admin)
        ) {
          throw new Error("The server returned an invalid login response.");
        }
        saveLogin(response.accessToken, response.admin, remember);
        router.replace("/home");
        return;
      }
      setIsComplete(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to complete verification.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (resendSeconds > 0 || isResending) return;
    setError("");
    setMessage("");
    setIsResending(true);
    try {
      const response = await postAuth("verification/resend", {
        challengeId,
        purpose,
      });
      setCode("");
      setResendSeconds(
        typeof response.resendAfterSeconds === "number"
          ? response.resendAfterSeconds
          : 45,
      );
      setMessage("A new verification code has been sent.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to resend the code.",
      );
    } finally {
      setIsResending(false);
    }
  }

  if (isComplete) {
    const completionCopy =
      purpose === "REGISTRATION"
        ? {
            title: "Email verified",
            detail: "Your SmartBill admin account and shop are ready.",
            action: "Continue to login",
          }
        : purpose === "PASSWORD_RESET"
          ? {
              title: "Password updated",
              detail: "Your password has been reset. You can sign in now.",
              action: "Back to login",
            }
          : {
              title: "Login successful",
              detail: "Your identity is verified and your session is active.",
              action: "Go to dashboard",
            };
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-teal-50 text-teal-700 ring-4 ring-teal-100">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-8 w-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </div>
        <div className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-bold tracking-wide text-slate-600">
          <StoreIcon />
          SMARTBILL <span className="text-slate-400">•</span> VERIFIED
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
          {completionCopy.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{completionCopy.detail}</p>
        <Link
          href={purpose === "LOGIN" ? "/home" : "/login"}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white transition hover:bg-teal-800"
        >
          {completionCopy.action}
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-teal-50 text-teal-700 ring-4 ring-teal-100">
        <ShieldIcon />
      </div>
      <div className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-bold tracking-wide text-slate-600">
        <StoreIcon />
        SMARTBILL <span className="text-slate-400">•</span> SECURE 2FA
      </div>
      <h1
        id="verification-title"
        className="text-center text-2xl font-bold tracking-tight text-slate-800"
      >
        {copy.title}
      </h1>
      <p className="mx-auto mt-2 max-w-xs text-center text-sm leading-relaxed text-slate-600">
        {copy.description}
      </p>

      <div className="mt-6 flex items-center gap-3 rounded-xl bg-sky-50 p-3.5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-100 text-teal-700">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-slate-500">Destination Address</p>
          <p className="truncate text-sm font-semibold text-slate-800">
            {destination}
          </p>
        </div>
        <Link
          href={getChangePath(purpose)}
          className="rounded px-1 py-2 text-xs font-bold text-teal-700 hover:underline"
        >
          Change
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <label
          htmlFor="verificationCode"
          className="mb-2 mt-6 block text-sm font-semibold text-slate-700"
        >
          Security code
        </label>
        <div className="relative flex gap-2 rounded-xl focus-within:ring-4 focus-within:ring-teal-700/10 sm:gap-2.5">
          <div className="pointer-events-none flex w-full gap-2 sm:gap-2.5">
            {Array.from({ length: 6 }, (_, index) => (
              <span
                key={index}
                className={`grid h-14 min-w-0 flex-1 place-items-center rounded-xl border text-xl font-bold ${
                  index === code.length
                    ? "border-teal-600 bg-sky-50 text-slate-800"
                    : "border-slate-100 bg-white text-slate-700 shadow-sm"
                }`}
              >
                {code[index] ?? <span className="text-slate-300">•</span>}
              </span>
            ))}
          </div>
          <input
            ref={codeInput}
            id="verificationCode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]{6}"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
              setError("");
            }}
            aria-label="6-digit verification code"
            className="absolute inset-0 h-full w-full cursor-text opacity-0"
          />
        </div>
        {error && (
          <p className="mt-2 text-xs text-red-700" role="alert">
            {error}
          </p>
        )}

        {purpose === "PASSWORD_RESET" && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                New password
              </label>
              <input
                id="newPassword"
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-700/10"
              />
              {passwordError && (
                <p className="mt-1 text-xs text-red-700" role="alert">
                  {passwordError}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Confirm password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                minLength={8}
                maxLength={128}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
                placeholder="Enter it again"
                className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-700/10"
              />
              {confirmError && (
                <p className="mt-1 text-xs text-red-700" role="alert">
                  {confirmError}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-sky-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600">
          <span className="mt-0.5 font-bold text-teal-700" aria-hidden="true">
            i
          </span>
          <span>{copy.info}</span>
        </div>

        {message && (
          <p className="mt-3 text-sm text-teal-700" role="status">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 text-sm font-bold text-white shadow-md shadow-teal-900/10 transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-70"
        >
          <LockIcon />
          {isLoading
            ? purpose === "PASSWORD_RESET"
              ? "Updating password..."
              : "Verifying..."
            : purpose === "PASSWORD_RESET"
              ? "Verify & Reset Password"
              : purpose === "REGISTRATION"
                ? "Verify & Create Account"
                : "Verify & Continue"}
        </button>
      </form>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={handleResend}
          disabled={resendSeconds > 0 || isResending}
          className="text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isResending
            ? "Sending code..."
            : resendSeconds > 0
              ? `Resend code in 00:${String(resendSeconds).padStart(2, "0")}`
              : "Resend verification code"}
        </button>
        <p className="mt-1 text-xs text-slate-400">
          The code expires in 10 minutes.
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <LockIcon />
          Secure email verification
        </span>
        <span className="font-medium text-teal-700">SmartBill</span>
      </div>
    </>
  );
}
