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
    assert.equal(error.code, "VALIDATION_FAILED");
    assert.equal(error.status, 422);
    return true;
  });
});

test("maps common HTTP failures to safe, status-specific guidance", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  const formData = new FormData();
  const cases = [
    [404, "CONTACT_CONFIGURATION", /temporarily unavailable/],
    [405, "CONTACT_CONFIGURATION", /temporarily unavailable/],
    [429, "RATE_LIMITED", /wait a few minutes/],
    [500, "SERVICE_UNAVAILABLE", /temporarily unavailable/],
  ];

  for (const [status, code, message] of cases) {
    globalThis.fetch = async () => Response.json({ error: "Internal provider detail." }, { status });
    await assert.rejects(
      submitContactMessage("https://formspree.io/f/test-form", formData),
      (error) => {
        assert.ok(error instanceof ContactSubmissionError);
        assert.equal(error.status, status);
        assert.equal(error.code, code);
        assert.match(error.message, message);
        assert.doesNotMatch(error.message, /Internal provider detail/);
        return true;
      },
    );
  }
});

test("reports request timeouts and network or CORS failures with diagnostic codes", async (context) => {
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
    (error) => error.code === "REQUEST_TIMEOUT" && /Sending timed out/.test(error.message),
  );

  globalThis.fetch = async () => {
    throw new TypeError("Failed to fetch.");
  };
  await assert.rejects(
    submitContactMessage("https://formspree.io/f/test-form", formData),
    (error) => error.code === "NETWORK_OR_CORS" && /couldn't reach the contact service/.test(error.message),
  );
});

test("rejects a missing or invalid Formspree endpoint before fetching", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  globalThis.fetch = () => assert.fail("Invalid endpoints must not be fetched.");

  for (const endpoint of ["", "https://example.com/contact", "http://formspree.io/f/test-form"]) {
    await assert.rejects(
      submitContactMessage(endpoint, new FormData()),
      (error) => error.code === "CONTACT_CONFIGURATION",
    );
  }
});

test("does not treat an unrecognized HTTP 200 response as a successful submission", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  globalThis.fetch = async () => Response.json({ message: "No explicit success flag." });

  await assert.rejects(
    submitContactMessage("https://formspree.io/f/test-form", new FormData()),
    (error) => error.code === "INVALID_RESPONSE" && error.status === 200,
  );
});
