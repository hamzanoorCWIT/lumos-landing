// Node 22.15+ — node --experimental-strip-types --test tests/consultation.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

// Resolve the Next.js aliases and server-only marker in the Node test runner.
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { shortCircuit: true, url: "data:text/javascript,export {}" };
    if (specifier.startsWith("@/")) return next(new URL("../" + specifier.slice(2) + ".ts", import.meta.url).href, context);
    if (specifier === "./site") return next("./site.ts", context);
    return next(specifier, context);
  },
});
const { POST } = await import("../app/api/consultation/route.ts");
hooks.deregister();

const origin = "https://clinic.example";
const fields = {
  kind: "consultation", name: "Ana & Sam", phone: "+971 50 000 0000", email: "test@visitor.example",
  message: "<script>alert(1)</script>\nTest", pageTitle: "Our Doctors", pagePath: "/doctors",
};
function submit(changes = {}, site = origin) {
  return POST(new Request(origin + "/api/consultation", {
    method: "POST", headers: { origin: site, "Content-Type": "application/json" },
    body: JSON.stringify({ ...fields, ...changes }),
  }));
}
const accepted = () => Response.json({ messageId: "mock-id" }, { status: 201 });
const payload = (mock, index) => JSON.parse(mock.mock.calls[index].arguments[1].body);

test.beforeEach(() => Object.assign(process.env, {
  SITE_URL: origin, BREVO_FROM_EMAIL: "sender@clinic.example", BREVO_FROM_NAME: "Clinic Test",
  TO_EMAIL: "team@clinic.example", BREVO_API_KEY: "mock-key",
}));

test("configuration, origin, spam and invalid fields fail before delivery", async t => {
  const mock = t.mock.method(globalThis, "fetch", accepted);
  for (const key of ["BREVO_API_KEY", "BREVO_FROM_NAME", "BREVO_FROM_EMAIL", "TO_EMAIL"]) {
    const value = process.env[key];
    delete process.env[key];
    assert.equal((await submit()).status, 503);
    process.env[key] = value;
  }
  assert.equal((await submit({}, "https://other.example")).status, 403);
  for (const changes of [
    { kind: "contact", message: " " }, { kind: "other" }, { website_url: "spam" }, { website: "spam" },
    { email: "" }, { email: "bad@local" }, { email: "a..b@example.org" }, { email: "x@example.org\r\nBcc: x" },
    { phone: "abc" }, { name: " " }, { name: "x\nBcc: y" }, { name: "a".repeat(101) },
    { pagePath: "//other.example" }, { pagePath: "/doctors?secret=1" },
    { pageTitle: "Title\r\nBcc: someone" }, { message: "x".repeat(1001) }, { message: "x".repeat(17000) },
  ]) {
    const response = await submit(changes);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).adminEmailSent, false);
  }
  assert.equal(mock.mock.callCount(), 0);
});

test("admin first, then branded confirmation with no private message, duplicate blocked", async t => {
  const mock = t.mock.method(globalThis, "fetch", accepted);
  const result = await submit({ to: "other@example.org", recipient: "other@example.org" });
  assert.equal(result.status, 200);
  const data = await result.json();
  assert.ok(data.success && data.adminEmailSent && data.confirmationEmailSent);
  assert.equal((await submit()).status, 409);
  assert.equal(mock.mock.callCount(), 2);
  const [url, options] = mock.mock.calls[0].arguments;
  assert.equal(url, "https://api.brevo.com/v3/smtp/email");
  assert.equal(options.headers["api-key"], "mock-key");
  const admin = payload(mock, 0);
  const user = payload(mock, 1);
  for (const body of [admin, user]) {
    assert.deepEqual(body.sender, { name: "Clinic Test", email: "sender@clinic.example" });
    assert.ok(body.htmlContent.includes(origin + "/media/clinic/lumos-logo.png"));
    assert.ok(body.htmlContent.includes("Ana &amp; Sam"));
    assert.ok(!body.htmlContent.includes("<script>"));
  }
  assert.equal(admin.subject, "New Contact Form Submission – Lumos Clinics");
  assert.deepEqual(admin.to, [{ email: process.env.TO_EMAIL }]);
  assert.equal(admin.replyTo.email, fields.email);
  for (const value of [fields.name, fields.email, fields.phone, fields.message, fields.pageTitle, origin + "/doctors", "Dubai time", "Consultation Request"])
    assert.ok(admin.textContent.includes(value));
  assert.ok(admin.htmlContent.includes("&lt;script&gt;"));
  assert.equal(user.subject, "Thank You for Contacting Lumos Clinics");
  assert.deepEqual(user.to, [{ email: fields.email }]);
  assert.match(user.textContent, /Hello Ana & Sam/);
  assert.match(user.textContent, /Dubai/);
  assert.ok(!user.textContent.includes(fields.message));
});

test("admin rejection, missing message ID and network errors never trigger confirmation", async t => {
  t.mock.method(console, "error", () => {});
  const mock = t.mock.method(globalThis, "fetch");
  for (const [i, [impl, status]] of [
    [() => new Response(null, { status: 401 }), 503],
    [() => new Response(null, { status: 429 }), 429],
    [() => Response.json({}), 502],
    [() => { throw new Error("private"); }, 502],
  ].entries()) {
    mock.mock.mockImplementation(impl);
    const response = await submit({ phone: "5000000" + i, email: "error" + i + "@example.org" });
    assert.equal(response.status, status);
    const data = await response.json();
    assert.ok(!data.success && !data.adminEmailSent && !data.confirmationEmailSent);
    assert.ok(!data.message.includes("private"));
    assert.equal(mock.mock.callCount(), i + 1);
  }
});

test("contact confirmation failure preserves acceptance and logs separately", async t => {
  const log = t.mock.method(console, "error", () => {});
  const mock = t.mock.method(globalThis, "fetch", () => new Response(null, { status: 500 }));
  mock.mock.mockImplementationOnce(accepted);
  const contact = { kind: "contact", phone: "5000012", email: "contact@example.org", pagePath: "/contact" };
  const response = await submit(contact);
  const data = await response.json();
  assert.ok(data.success && data.adminEmailSent && !data.confirmationEmailSent);
  assert.match(payload(mock, 0).htmlContent, /New Contact Enquiry/);
  assert.match(log.mock.calls[0].arguments[0], /Confirmation/);
  assert.equal((await submit(contact)).status, 409);
  assert.equal(mock.mock.callCount(), 2);
});

test("concurrent duplicates, empty optional message and rate limits", async t => {
  const mock = t.mock.method(globalThis, "fetch", accepted);
  const input = { phone: "5000013", email: "limit@example.org", message: "" };
  const responses = await Promise.all([submit(input), submit(input)]);
  assert.deepEqual(responses.map(r => r.status).sort(), [200, 409]);
  assert.match(payload(mock, 0).textContent, /Not provided/);
  for (const message of ["one", "two"]) assert.equal((await submit({ ...input, message })).status, 200);
  assert.equal((await submit({ ...input, phone: "5000014", message: "three" })).status, 429);
  assert.equal((await submit({ ...input, email: "new@example.org", message: "four" })).status, 429);
  assert.equal(mock.mock.callCount(), 6);
});
