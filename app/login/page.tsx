"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  getVerificationUrl,
  isRecord,
  postAuth,
  saveLogin,
  validateEmail,
  validatePassword,
} from "../auth-utils";

function StoreIcon({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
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

function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="ml-4 h-5 w-5 shrink-0 text-slate-500"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-1.5a4.5 4.5 0 0 0-4.5-4.5h-7A4.5 4.5 0 0 0 4 19.5V21" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className ?? "ml-4 h-5 w-5 shrink-0 text-slate-500"}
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

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {hidden ? (
        <>
          <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.5 5.2A11 11 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3 3.8M6.2 6.2C4.2 7.7 3 10 3 12c0 0 3.5 7 9 7a9.4 9.4 0 0 0 3.2-.6" />
        </>
      ) : (
        <>
          <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
          <circle cx="12" cy="12" r="2.5" />
        </>
      )}
    </svg>
  );
}

export default function Home() {
  const router = useRouter();
  const [adminId, setAdminId] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const nextEmailError = validateEmail(adminId) ?? "";
    const nextPasswordError = validatePassword(password) ?? "";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) return;

    setIsLoading(true);
    try {
      const response = await postAuth("login", {
        email: adminId.trim(),
        password,
      });

      if (typeof response.accessToken === "string" && isRecord(response.admin)) {
        saveLogin(response.accessToken, response.admin, remember);
        router.replace("/home");
        return;
      }

      router.push(getVerificationUrl("LOGIN", response, remember));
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
        className="relative w-full max-w-md overflow-hidden rounded-xl border border-slate-100 bg-white px-6 py-8 shadow-xl shadow-slate-900/10 sm:px-9 sm:py-9"
        aria-labelledby="login-title"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-teal-700" />
        <header className="mb-7 flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-50">
            <StoreIcon className="h-9 w-9 p-1 text-teal-700 stroke-[2.2]" />
          </div>
          <div>
            <div className="text-2xl font-extrabold leading-none tracking-tight text-slate-800">
              Smart<span className="text-teal-700">Bill</span>
              <span className="ml-1 text-teal-500">⌁</span>
            </div>
            <p className="mt-1.5 text-[10px] font-extrabold tracking-wider text-slate-500">
              HARDWARE SHOP MANAGEMENT
            </p>
          </div>
        </header>

        <h1
          id="login-title"
          className="text-center text-2xl font-bold tracking-tight text-slate-800"
        >
          Login to your account
        </h1>
        <div className="mx-auto mb-6 mt-3 flex w-fit items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <LockIcon className="h-3.5 w-3.5 text-slate-500" />
          <span>Only Admin Login</span>
        </div>

        <form onSubmit={handleLogin} noValidate>
          <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-600">
            <label htmlFor="adminId">Admin ID</label>
            <span className="text-xs font-normal text-slate-500">Required</span>
          </div>
          <div
            className={`flex h-12 items-center rounded-lg border bg-slate-100 transition focus-within:bg-white focus-within:ring-4 focus-within:ring-teal-700/10 ${
              emailError
                ? "border-red-400 focus-within:border-red-500"
                : "border-transparent focus-within:border-teal-600"
            }`}
          >
            <UserIcon />
            <input
              id="adminId"
              name="adminId"
              type="email"
              required
              maxLength={255}
              value={adminId}
              onChange={(event) => {
                setAdminId(event.target.value);
                if (emailError) setEmailError(validateEmail(event.target.value) ?? "");
              }}
              onBlur={() => setEmailError(validateEmail(adminId) ?? "")}
              placeholder="Enter admin email"
              autoComplete="username"
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? "email-error" : undefined}
              className="h-full w-full bg-transparent px-3 text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400"
            />
          </div>
          {emailError && (
            <p id="email-error" className="mt-1.5 text-xs text-red-700" role="alert">
              {emailError}
            </p>
          )}

          <div className="mb-2 mt-4 text-sm font-semibold text-slate-600">
            <label htmlFor="password">Password</label>
          </div>
          <div
            className={`flex h-12 items-center rounded-lg border bg-slate-100 transition focus-within:bg-white focus-within:ring-4 focus-within:ring-teal-700/10 ${
              passwordError
                ? "border-red-400 focus-within:border-red-500"
                : "border-transparent focus-within:border-teal-600"
            }`}
          >
            <LockIcon />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (passwordError) {
                  setPasswordError(validatePassword(event.target.value) ?? "");
                }
              }}
              onBlur={() => setPasswordError(validatePassword(password) ?? "")}
              placeholder="Enter password"
              autoComplete="current-password"
              aria-invalid={Boolean(passwordError)}
              aria-describedby={passwordError ? "password-error" : undefined}
              className="h-full w-full bg-transparent px-3 text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400"
            />
            <button
              type="button"
              className="grid h-11 w-11 shrink-0 place-items-center text-slate-500 hover:text-slate-700"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <EyeIcon hidden={showPassword} />
            </button>
          </div>
          {passwordError && (
            <p
              id="password-error"
              className="mt-1.5 text-xs text-red-700"
              role="alert"
            >
              {passwordError}
            </p>
          )}

          <div className="mb-5 mt-4 flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
                className="h-4 w-4 rounded accent-teal-700"
              />
              <span>Remember this terminal</span>
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-bold text-teal-700 hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          {message && (
            <p className="mb-3 text-sm text-red-700" role="alert">
              {message}
            </p>
          )}

          <button
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-teal-700 text-sm font-bold text-white shadow-md shadow-teal-900/10 transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={isLoading}
          >
            <span>{isLoading ? "Signing in..." : "Login"}</span>
            {!isLoading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <aside className="mt-6 flex items-start gap-2.5 rounded-lg bg-sky-50 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-teal-700 font-serif text-[10px] font-bold text-white">
            i
          </span>
          <p>
            <strong className="block text-[13px] text-slate-700">
              Admin Login
            </strong>
            Use the email and password provided when your admin account was
            registered.
          </p>
        </aside>

        <p className="mt-5 text-center text-sm text-slate-600">
          New to SmartBill?{" "}
          <Link
            href="/register"
            className="font-bold text-teal-700 hover:underline"
          >
            Create admin account
          </Link>
        </p>
      </section>
    </main>
  );
}
