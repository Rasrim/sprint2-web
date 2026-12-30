"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import {
  getVerificationUrl,
  postAuth,
  validateEmail,
  validatePassword,
} from "../auth-utils";

type RegistrationErrors = Partial<
  Record<
    "shopName" | "name" | "email" | "password" | "confirmPassword" | "address" | "phone",
    string
  >
>;

export default function RegisterPage() {
  const router = useRouter();
  const [shopName, setShopName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  function validate(): RegistrationErrors {
    const nextErrors: RegistrationErrors = {};
    if (shopName.length > 150) {
      nextErrors.shopName = "Shop name must be 150 characters or fewer.";
    }
    if (!name.trim()) nextErrors.name = "Admin name is required.";
    else if (name.trim().length > 150) {
      nextErrors.name = "Admin name must be 150 characters or fewer.";
    }
    const emailError = validateEmail(email);
    if (emailError) nextErrors.email = emailError;
    const passwordError = validatePassword(password);
    if (passwordError) nextErrors.password = passwordError;
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (address.length > 500) {
      nextErrors.address = "Address must be 500 characters or fewer.";
    }
    if (phone.length > 32) {
      nextErrors.phone = "Phone must be 32 characters or fewer.";
    }
    return nextErrors;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    try {
      const response = await postAuth("register", {
        name: name.trim(),
        email: email.trim(),
        password,
        ...(shopName.trim() ? { shopName: shopName.trim() } : {}),
        ...(address.trim() ? { shopAddress: address.trim() } : {}),
        ...(phone.trim() ? { shopPhone: phone.trim() } : {}),
      });
      router.push(getVerificationUrl("REGISTRATION", response));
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

  function inputClass(error?: string) {
    return `h-11 w-full rounded-lg border bg-slate-50 px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-teal-700/10 ${
      error
        ? "border-red-400 focus:border-red-500"
        : "border-slate-200 focus:border-teal-600"
    }`;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8 sm:px-6">
      <section
        className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-slate-100 bg-white px-6 py-8 shadow-xl shadow-slate-900/10 sm:px-9 sm:py-9"
        aria-labelledby="register-title"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-teal-700" />
        <header className="mb-6 flex items-center gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-teal-50">
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              className="h-9 w-9 p-1 text-teal-700"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21.5v19h30v-19M6.5 15.5 10.8 8h26.4l4.3 7.5" />
              <path d="M6.5 15.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5c0 3.1 2.5 5.5 5.5 5.5s5.5-2.4 5.5-5.5H6.5Z" />
              <path d="M14 40.5V29h9v11.5M26 29h7v5h-7z" />
            </svg>
          </div>
          <div>
            <div className="text-2xl font-extrabold leading-none tracking-tight text-slate-800">
              Smart<span className="text-teal-700">Bill</span>
            </div>
            <p className="mt-1.5 text-[10px] font-extrabold tracking-wider text-slate-500">
              HARDWARE SHOP MANAGEMENT
            </p>
          </div>
        </header>

        <div className="mb-6">
          <h1
            id="register-title"
            className="text-2xl font-bold tracking-tight text-slate-800"
          >
            Create your admin account
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            We&apos;ll email a verification code before creating your shop.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="shopName"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Shop name <span className="font-normal text-slate-400">Optional</span>
              </label>
              <input
                id="shopName"
                value={shopName}
                maxLength={150}
                onChange={(event) => setShopName(event.target.value)}
                placeholder="Your shop name"
                className={inputClass(errors.shopName)}
                aria-invalid={Boolean(errors.shopName)}
              />
              {errors.shopName && (
                <p className="mt-1 text-xs text-red-700" role="alert">
                  {errors.shopName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Admin name <span className="text-red-600">*</span>
              </label>
              <input
                id="name"
                value={name}
                required
                maxLength={150}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                className={inputClass(errors.name)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name && (
                <p id="name-error" className="mt-1 text-xs text-red-700" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Admin email <span className="text-red-600">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={email}
                required
                maxLength={255}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className={inputClass(errors.email)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <p id="email-error" className="mt-1 text-xs text-red-700" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Password <span className="text-red-600">*</span>
              </label>
              <input
                id="password"
                type="password"
                value={password}
                required
                minLength={8}
                maxLength={128}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                className={inputClass(errors.password)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
              />
              {errors.password && (
                <p id="password-error" className="mt-1 text-xs text-red-700" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Confirm password <span className="text-red-600">*</span>
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                required
                minLength={8}
                maxLength={128}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Enter password again"
                autoComplete="new-password"
                className={inputClass(errors.confirmPassword)}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? "confirm-password-error" : undefined
                }
              />
              {errors.confirmPassword && (
                <p
                  id="confirm-password-error"
                  className="mt-1 text-xs text-red-700"
                  role="alert"
                >
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="address"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Shop address <span className="font-normal text-slate-400">Optional</span>
              </label>
              <input
                id="address"
                value={address}
                maxLength={500}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Shop location"
                autoComplete="street-address"
                className={inputClass(errors.address)}
              />
              {errors.address && (
                <p className="mt-1 text-xs text-red-700" role="alert">
                  {errors.address}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 block text-sm font-semibold text-slate-600"
              >
                Shop phone <span className="font-normal text-slate-400">Optional</span>
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                maxLength={32}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Shop contact number"
                autoComplete="tel"
                className={inputClass(errors.phone)}
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-700" role="alert">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          {message && (
            <p className="mt-4 text-sm text-red-700" role="alert">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-teal-700 text-sm font-bold text-white shadow-md shadow-teal-900/10 transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-70"
          >
            {isLoading ? "Sending verification code..." : "Create account"}
            {!isLoading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link href="/login" className="font-bold text-teal-700 hover:underline">
            Back to login
          </Link>
        </p>
      </section>
    </main>
  );
}
