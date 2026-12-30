"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useSiteData } from "@/components/cms-provider";
import { copyLabel } from "@/lib/cms-shared";

export function ConsultationButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog"
      onClick={() => document.querySelector<HTMLDialogElement>("#consultation")?.showModal()}>
      {children}
    </button>
  );
}

/**
 * The booking form. By default it is the dialog opened by `ConsultationButton`;
 * `card` shows the same consultation form in the page, `inline` is the contact form.
 */
export function EnquiryForm({ inline = false, card = false }: { inline?: boolean; card?: boolean }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "limited" | "duplicate" | "invalid" | "unavailable" | "error">("idle");
  const pending = useRef(false);
  const { copy: uiCopy, mainSite } = useSiteData();
  const text = (key: string, fallback: string) => copyLabel(uiCopy, "components__consultation", key, fallback);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || status === "sent") return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (inline && !String(fields.message).trim()) {
      const input = form.querySelector("textarea");
      input?.setCustomValidity("Please enter a message.");
      input?.reportValidity();
      return;
    }
    pending.current = true;
    setStatus("sending");
    try {
      const response = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, kind: inline ? "contact" : "consultation", pageTitle: document.title, pagePath: location.pathname }),
      });
      if (response.status === 503) return setStatus("unavailable");
      if (response.status === 429) return setStatus("limited");
      if (response.status === 409) return setStatus("duplicate");
      if (response.status === 400) return setStatus("invalid");
      const result = await response.json();
      if (!response.ok || result.success !== true || result.adminEmailSent !== true) throw new Error();
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      pending.current = false;
    }
  }

  const content = (
    <>
      {status === "sent" ? (
        <p role="status">{inline ? text("text_14", "Thank you. Our team will get in touch about your message.") : text("text_13", "Thank you. We’ll contact you to arrange your appointment.")}</p>
      ) : (
        <form onSubmit={submit} method="post" data-clarity-mask="true">
          <div hidden inert>
            <input type="text" name="website_url" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" />
          </div>
          <label>{text("text_3", "Full name")}<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={100} /></label>
          <label>{text("text_4", "Phone number")}<input name="phone" type="tel" autoComplete="tel" required
            pattern="(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)\+?[0-9 \(\)\-]+" maxLength={30} /></label>
          <label>{text("text_5", "Email")}<input name="email" type="email" autoComplete="email" required pattern=".+@.+\..+" maxLength={254} /></label>
          <label>{text("text_6", "Message")}{!inline && text("text_7", " (optional)")}<textarea onInput={event => event.currentTarget.setCustomValidity("")} required={inline} name="message" rows={3} maxLength={1000} /></label>
          <p>{text("text_8", "Please leave out medical details. We’ll use your information to reply. ")}<a href={`${mainSite}/privacy-policy`} target="_blank" rel="noopener noreferrer">{text("text_9", "Privacy Policy")}</a></p>
          {status === "unavailable" && <p role="alert">The form is temporarily unavailable. Please call us or use WhatsApp.</p>}
          {status === "limited" && <p role="alert">Too many requests. Please try again in 15 minutes or call us.</p>}
          {status === "duplicate" && <p role="alert">This request was already submitted or is being processed. Please wait a minute before trying again.</p>}
          {status === "invalid" && <p role="alert">Please check your name, email address, phone number and message.</p>}
          {status === "error" && <p role="alert">We couldn’t send your request. Please try again or contact us by phone or WhatsApp.</p>}
          <button className="button button-dark" disabled={status === "sending"}>
            {status === "sending" ? text("text_12", "Sending…") : inline ? text("text_11", "Send Message") : text("text_10", "Request a Consultation")}
          </button>
        </form>
      )}
    </>
  );

  if (card) {
    return (
      <section className="lp-form enquiry" id="book" aria-labelledby="book-title">
        <h2 id="book-title">{text("text_1", "Book a Consultation")}</h2>
        {content}
      </section>
    );
  }

  if (inline) {
    return (
      <section className="contact-form enquiry" aria-labelledby="contact-title">
        <h2 id="contact-title">{text("text_2", "Send a Message")}</h2>
        {content}
      </section>
    );
  }

  return (
    <dialog className="enquiry" id="consultation" data-lenis-prevent aria-labelledby="consult-title"
      onClose={() => { if (status !== "sending") setStatus("idle"); }}>
      <button type="button" className="dialog-close" aria-label={text("text_15", "Close")}
        onClick={event => event.currentTarget.closest("dialog")?.close()}>×</button>
      <h2 id="consult-title">{text("text_1", "Book a Consultation")}</h2>
      {content}
    </dialog>
  );
}
