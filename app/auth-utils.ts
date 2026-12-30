export type VerificationPurpose = "LOGIN" | "REGISTRATION" | "PASSWORD_RESET";
export type ApiPayload = Record<string, unknown>;

const apiUrl = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3002"
).replace(/\/$/, "");

export async function postAuth(
  path: string,
  payload: Record<string, string>,
): Promise<ApiPayload> {
  const response = await fetch(`${apiUrl}/api/v1/users/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body: unknown = await response.json().catch(() => null);
  const data = isRecord(body) ? body : {};

  if (!response.ok) {
    throw new Error(getResponseMessage(data, "The request could not be completed."));
  }
  return data;
}

export function isRecord(value: unknown): value is ApiPayload {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getResponseMessage(
  body: ApiPayload,
  fallback: string,
): string {
  if (typeof body.message === "string") return body.message;
  if (Array.isArray(body.message)) {
    return body.message
      .filter((item): item is string => typeof item === "string")
      .join(" ");
  }
  return fallback;
}

export function getVerificationUrl(
  purpose: VerificationPurpose,
  response: ApiPayload,
  remember = true,
): string {
  if (
    response.verificationRequired !== true ||
    typeof response.challengeId !== "string" ||
    typeof response.destination !== "string"
  ) {
    throw new Error("The server returned an invalid verification session.");
  }
  const params = new URLSearchParams({
    purpose,
    challengeId: response.challengeId,
    destination: response.destination,
    remember: String(remember),
    resendAfterSeconds:
      typeof response.resendAfterSeconds === "number"
        ? String(response.resendAfterSeconds)
        : "45",
  });
  return `/verify?${params.toString()}`;
}

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) return "Email is required.";
  if (value.length > 255) return "Email must be 255 characters or fewer.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter a valid email address.";
  }
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password must be 128 characters or fewer.";
  return undefined;
}

export function saveLogin(
  accessToken: string,
  admin: unknown,
  remember: boolean,
) {
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem("smartbill_access_token", accessToken);
  storage.setItem("smartbill_admin", JSON.stringify(admin));
}
