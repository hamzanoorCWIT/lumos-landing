import { createHash } from "node:crypto";

import { brevoConfig, sendEmail, validEmail } from "@/lib/brevo";
import { adminEmail, confirmationEmail } from "@/lib/enquiry-emails";

function failure(status: number) {
  const message = status === 429 ? "Too many requests. Please try again later."
    : status === 409 ? "This request was already submitted or is being processed."
    : status >= 500 ? "We couldn’t confirm delivery. Please try again later."
    : "Please check your form details.";
  return Response.json({ success: false, adminEmailSent: false, confirmationEmailSent: false, message }, { status });
}

const maxBytes = 16000;

// Cap actual bytes even when Content-Length is missing.
async function readForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const buffer = new Uint8Array(maxBytes);
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (size + value.length > maxBytes) {
      await reader.cancel();
      return null;
    }
    buffer.set(value, size);
    size += value.length;
  }
  return JSON.parse(new TextDecoder().decode(buffer.subarray(0, size)));
}

// Per-instance limits. Avoid retaining raw contact details or trusting forwarded IPs.
const limits = new Map<string, { count: number; until: number }>();
const duplicates = new Map<string, number>();
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

function limited(phone: string, email: string) {
  const now = Date.now();
  for (const [key, window] of limits) if (now >= window.until) limits.delete(key);
  const windows = [
    ["total", 20, 60000],
    [hash(phone.replace(/\D/g, "")), 3, 900000],
    [hash(email.toLowerCase()), 3, 900000],
  ] as const;
  for (const [key, max] of windows) if ((limits.get(key)?.count ?? 0) >= max) return true;
  for (const [key, , duration] of windows) {
    const window = limits.get(key) ?? { count: 0, until: now + duration };
    window.count++;
    limits.set(key, window);
  }
  return false;
}

export async function POST(request: Request) {
  const configured = URL.parse(process.env.SITE_URL || "");
  const incoming = URL.parse(request.headers.get("origin") || "");
  // Local Next dev may switch ports when another project is already running.
  const local = process.env.NODE_ENV === "development" && incoming &&
    ["localhost", "127.0.0.1", "192.168.1.88"].includes(incoming.hostname) &&
    incoming.host === request.headers.get("host") && incoming.protocol === "http:";
  const origin = local ? incoming.origin : configured?.origin;
  if (!origin || !/^https?:\/\//.test(origin)) return failure(503);
  if (request.headers.get("origin") !== origin) return failure(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return failure(415);
  if (Number(request.headers.get("content-length")) > maxBytes) return failure(413);
  const data = await readForm(request).catch(() => null);
  if (!data || data.website || data.website_url || !["contact", "consultation"].includes(data.kind) || ["name", "phone", "email", "message", "pageTitle", "pagePath"]
    .some(key => typeof data[key] !== "string")) return failure(400);

  const field = (key: string): string => data[key].trim();
  if (/[\x00-\x1f\x7f]/.test(data.name + data.email + data.phone + data.pageTitle + data.pagePath) ||
      /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(data.message)) return failure(400);
  const name = field("name");
  const phone = field("phone");
  const email = field("email");
  const message = field("message");
  const contact = data.kind === "contact";
  if (contact && !message) return failure(400);
  const pageTitle = field("pageTitle");
  const pagePath = field("pagePath");
  if (!name || name.length > 100 ||
      !/^\+?[\d ()-]{7,30}$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g, "")) ||
      !validEmail(email) ||
      message.length > 1000 || !pageTitle || pageTitle.length > 300 ||
      !/^\/(?!\/)[^?#\\\s]{0,1023}$/.test(pagePath)) return failure(400);

  const source = new URL(pagePath, origin);
  if (source.origin !== origin || source.pathname !== pagePath) return failure(400);
  const config = brevoConfig();
  if (!config) return failure(503);

  const now = Date.now();
  for (const [key, until] of duplicates) if (until <= now) duplicates.delete(key);
  const id = hash(JSON.stringify([phone.replace(/\D/g, ""), email.toLowerCase(), message, pagePath, contact]));
  if (duplicates.has(id)) return failure(409);
  if (limited(phone, email)) return failure(429);

  const notification = adminEmail({ name, phone, email, message, pageTitle, source, contact });
  duplicates.set(id, now + 60000);
  const status = await sendEmail(config, config.admin, notification, email);
  if (status !== 200) {
    duplicates.delete(id);
    console.error("[consultation] Admin notification failed", status);
    return failure(status);
  }

  let confirmationEmailSent = false;
  try {
    const result = await sendEmail(config, email, confirmationEmail(name, origin));
    confirmationEmailSent = result === 200;
    if (!confirmationEmailSent) console.error("[consultation] Confirmation failed", result);
  } catch {
    console.error("[consultation] Confirmation failed");
  }
  return Response.json({
    success: true, adminEmailSent: true, confirmationEmailSent,
    message: "Your message has been sent successfully.",
  });
}
