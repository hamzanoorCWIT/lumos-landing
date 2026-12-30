import type { EmailContent } from "./brevo";
import { site } from "./site";

const brand = "Lumos Clinics";

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function layout(origin: string, title: string, body: string) {
  return `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
  <body style="margin:0;background:#f3f6fb">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:16px 8px">
  <!--[if mso]><table role="presentation" width="620"><tr><td><![endif]-->
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff">
    <tr><td style="padding:20px"><img src="${escapeHtml(origin)}/media/clinic/lumos-logo.png" alt="${brand}" width="180" style="display:block;max-width:100%;height:auto"></td></tr>
    <tr><td style="padding:22px;background:#1f3b5b;color:#ffe6d0;font:28px Georgia,serif">${title}</td></tr>
    <tr><td style="padding:20px;font:16px/1.55 Arial,sans-serif;color:#1f3b5b;overflow-wrap:anywhere">${body}</td></tr>
  </table><!--[if mso]></td></tr></table><![endif]-->
  </td></tr></table></body></html>`;
}

type Enquiry = {
  name: string; phone: string; email: string; message: string;
  pageTitle: string; source: URL; contact: boolean;
};

export function adminEmail(fields: Enquiry): EmailContent {
  const { name, phone, email, message, pageTitle, source, contact } = fields;
  const title = contact ? "New Contact Enquiry" : "New Consultation Request";
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short",
  }).format(new Date());
  const rows = [
    ["Name", name],
    ["Phone", phone, "tel:" + phone.replace(/[^+0-9]/g, "")],
    ["Email", email, "mailto:" + email],
    ["Message", message || "Not provided"],
    ["Source page", pageTitle],
    ["Page URL", source.href, source.href],
    ["Dubai time", time],
  ];
  const content = rows.map(([label, value, link]) => {
    const text = escapeHtml(value).replace(/\r?\n/g, "<br>");
    return `<tr><th align="left" valign="top" style="padding:8px 8px 8px 0;color:#526170;width:28%">${label}</th>
      <td style="padding:8px 0;word-break:break-word">${link ? `<a style="color:#315980" href="${escapeHtml(link)}">${text}</a>` : text}</td></tr>`;
  }).join("");
  return {
    subject: `New Contact Form Submission – ${brand}`,
    textContent: `${brand} — ${title}\n\n` + rows.map(([k, v]) => k + ": " + v).join("\n"),
    htmlContent: layout(source.origin, title,
      `<table width="100%" cellspacing="0" style="table-layout:fixed;font:15px/1.5 Arial,sans-serif;color:#1f3b5b">${content}</table>`),
  };
}

export function confirmationEmail(name: string, origin: string): EmailContent {
  const greeting = `Hello ${name},`;
  const thanks = `Thank you for contacting ${brand}. We’ve received your inquiry and our team will be in touch soon.`;
  const contact = [site.legalName, site.address, site.openingHours, site.phone.display, site.email.display];
  return {
    subject: `Thank You for Contacting ${brand}`,
    textContent: [greeting, thanks, contact.join("\n")].join("\n\n"),
    htmlContent: layout(origin, "We’ve received your inquiry", `
      <p>${escapeHtml(greeting)}</p><p>${thanks}</p>
      <p style="border-top:1px solid #dce5ef;padding-top:16px">
        <strong>${escapeHtml(site.legalName)}</strong><br>${escapeHtml(site.address)}<br>${escapeHtml(site.openingHours)}</p>
      <a style="color:#315980" href="${escapeHtml(site.phone.href)}">${escapeHtml(site.phone.display)}</a><br>
      <a style="color:#315980" href="${escapeHtml(site.email.href)}">${escapeHtml(site.email.display)}</a>`),
  };
}
