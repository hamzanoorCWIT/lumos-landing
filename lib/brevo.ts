import "server-only";

export type EmailContent = { subject: string; textContent: string; htmlContent: string };

export function validEmail(value: string) {
  const [local, domain, extra] = value.split("@");
  return value.length <= 254 && extra === undefined && !!domain && local.length <= 64 &&
    /^[a-z0-9_%+'-]+(?:\.[a-z0-9_%+'-]+)*$/i.test(local) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain);
}

export function brevoConfig() {
  const key = process.env.BREVO_API_KEY?.trim();
  const email = process.env.BREVO_FROM_EMAIL?.trim() ?? "";
  const name = process.env.BREVO_FROM_NAME?.trim();
  const admin = process.env.TO_EMAIL?.trim() ?? "";
  if (!key || !name || name.length > 100 || /[\r\n]/.test(name + key) ||
      !validEmail(email) || !validEmail(admin)) return null;
  return { key, sender: { name, email }, admin };
}

type Config = NonNullable<ReturnType<typeof brevoConfig>>;

export async function sendEmail(config: Config, to: string, content: EmailContent, replyTo?: string) {
  try {
    const result = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": config.key },
      body: JSON.stringify({
        sender: config.sender, to: [{ email: to }],
        replyTo: replyTo ? { email: replyTo } : undefined,
        ...content,
      }),
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) {
      if (result.status === 401 || result.status === 403) return 503;
      return result.status === 429 ? 429 : 502;
    }
    const { messageId } = await result.json();
    return typeof messageId === "string" && messageId.trim() ? 200 : 502;
  } catch (error) {
    return error instanceof Error && error.name === "TimeoutError" ? 504 : 502;
  }
}
