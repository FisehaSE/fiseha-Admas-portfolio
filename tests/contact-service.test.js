import test from "node:test";
import assert from "node:assert/strict";
import { ContactSubmissionError, submitContactMessage } from "../src/services/contact-service.js";

test("submits the DTO as same-origin JSON", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });

  let submittedBody;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, "/api/contact");
    assert.equal(options.method, "POST");
    assert.equal(options.headers.Accept, "application/json");
    assert.equal(options.headers["Content-Type"], "application/json");
    assert.ok(options.signal instanceof AbortSignal);
    submittedBody = options.body;
    return Response.json({ success: true, message: "Message sent successfully." });
  };

  const result = await submitContactMessage("/api/contact", {
    name: "Fiseha",
    email: "fiseha@example.com",
    subject: "Project inquiry",
    message: "I would like to discuss a project.",
  });
  assert.deepEqual(JSON.parse(submittedBody), {
    name: "Fiseha",
    email: "fiseha@example.com",
    subject: "Project inquiry",
    message: "I would like to discuss a project.",
  });
  assert.equal(result.message, "Message sent successfully.");

  globalThis.fetch = async () => Response.json(
    { success: false, error: "Too many messages." },
    { status: 429 },
  );
  await assert.rejects(
    submitContactMessage("/api/contact", {}),
    /Too many messages/,
  );
});
