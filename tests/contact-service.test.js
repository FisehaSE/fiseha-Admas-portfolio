import test from "node:test";
import assert from "node:assert/strict";
import { ContactSubmissionError, submitContactMessage } from "../src/services/contact-service.js";

test("submits the form as FormData and asks Formspree for JSON", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  const formData = new FormData();
  formData.set("name", "Fiseha");
  formData.set("email", "fiseha@example.com");
  formData.set("subject", "Project inquiry");
  formData.set("message", "I would like to discuss a project.");
  formData.set("_gotcha", "");

  globalThis.fetch = async (url, options) => {
    assert.equal(url, "https://formspree.io/f/test-form");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.Accept, "application/json");
    assert.equal(Object.hasOwn(options.headers, "Content-Type"), false);
    assert.equal(options.body, formData);
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json({ ok: true, message: "Message sent successfully." });
  };

  const result = await submitContactMessage("https://formspree.io/f/test-form", formData);
  assert.equal(result.message, "Message sent successfully.");
});

test("surfaces Formspree field errors and preserves their messages", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  globalThis.fetch = async () => Response.json(
    { errors: [{ field: "email", message: "Please verify your email address." }] },
    { status: 422 },
  );
  const formData = new FormData();
  await assert.rejects(submitContactMessage("https://formspree.io/f/test-form", formData), (error) => {
    assert.ok(error instanceof ContactSubmissionError);
    assert.equal(error.message, "Please verify your email address.");
    assert.deepEqual(error.fieldErrors, { email: "Please verify your email address." });
    return true;
  });
});

test("reports request timeouts and network failures", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  const formData = new FormData();

  globalThis.fetch = async () => {
    throw new DOMException("Request timed out.", "TimeoutError");
  };
  await assert.rejects(
    submitContactMessage("https://formspree.io/f/test-form", formData),
    /Sending timed out/,
  );

  globalThis.fetch = async () => {
    throw new TypeError("Network unavailable.");
  };
  await assert.rejects(
    submitContactMessage("https://formspree.io/f/test-form", formData),
    /check your connection/,
  );
});
