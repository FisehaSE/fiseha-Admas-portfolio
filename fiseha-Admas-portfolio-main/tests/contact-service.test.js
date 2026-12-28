import test from "node:test";
import assert from "node:assert/strict";
import { ContactSubmissionError, submitContactMessage } from "../src/services/contact-service.js";

test("rejects endpoints outside the configured Formspree boundary", async () => {
  await assert.rejects(
    submitContactMessage("https://example.com/collect", {}),
    ContactSubmissionError,
  );
  await assert.rejects(
    submitContactMessage("http://formspree.io/f/abc123", {}),
    ContactSubmissionError,
  );
});

test("submits the DTO and reports provider rate limits", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  let submittedBody;
  globalThis.fetch = async (url, options) => {
    assert.equal(url.origin, "https://formspree.io");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.Accept, "application/json");
    assert.ok(options.signal instanceof AbortSignal);
    submittedBody = options.body;
    return new Response(null, { status: 200 });
  };

  await submitContactMessage("https://formspree.io/f/xdkgqkqv", {
    name: "Fiseha",
    email: "fiseha@example.com",
    subject: "Project inquiry",
    message: "I would like to discuss a project.",
  });
  assert.equal(submittedBody.get("name"), "Fiseha");
  assert.equal(submittedBody.get("email"), "fiseha@example.com");
  assert.equal(submittedBody.has("_gotcha"), false);

  globalThis.fetch = async () => new Response(null, { status: 429 });
  await assert.rejects(
    submitContactMessage("https://formspree.io/f/xdkgqkqv", {}),
    /Too many attempts/,
  );
});
