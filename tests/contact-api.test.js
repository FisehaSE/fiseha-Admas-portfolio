import test from "node:test";
import assert from "node:assert/strict";
import { createContactHandler } from "../server/contact-handler.js";
import healthHandler from "../api/health.js";

function request(payload, options = {}) {
  const body = Buffer.from(typeof payload === "string" ? payload : JSON.stringify(payload));
  const headers = {
    host: "portfolio.example",
    origin: "https://portfolio.example",
    "content-type": "application/json",
    "content-length": String(body.length),
    "x-real-ip": "203.0.113.8",
    ...options.headers,
  };
  return {
    method: options.method ?? "POST",
    headers,
    async *[Symbol.asyncIterator]() {
      yield body;
    },
  };
}

function responseRecorder() {
  return {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function createHarness(overrides = {}) {
  const sent = [];
  let rateLimitCalls = 0;
  const handler = createContactHandler({
    sendEmail: async (email) => sent.push(email),
    rateLimit: async () => {
      rateLimitCalls += 1;
      return { success: true };
    },
    ...overrides,
  });
  return { handler, sent, getRateLimitCalls: () => rateLimitCalls };
}

const validPayload = {
  name: "  Fiseha  ",
  email: " fiseha@example.com ",
  subject: " Project inquiry ",
  message: " Please contact me about a project. ",
};

test("valid input is normalized, safely rendered, and sent with reply-to", async () => {
  const harness = createHarness();
  const res = responseRecorder();

  await harness.handler(request({
    ...validPayload,
    name: " <script>alert(1)</script> ",
    message: " <img src=x onerror=alert(1)> ",
  }), res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, message: "Message sent successfully." });
  assert.equal(harness.sent.length, 1);
  assert.equal(harness.sent[0].name, "<script>alert(1)</script>");
  assert.equal(harness.sent[0].replyTo, "fiseha@example.com");
  assert.ok(harness.sent[0].html.includes("&lt;script&gt;"));
  assert.ok(harness.sent[0].html.includes("&lt;img"));
  assert.ok(!harness.sent[0].html.includes("<script>"));
  assert.equal(harness.getRateLimitCalls(), 1);
  assert.equal(res.headers["Cache-Control"], "no-store");
});

test("invalid input returns 400 and does not send an email", async () => {
  const harness = createHarness();
  const res = responseRecorder();

  await harness.handler(request({
    name: "x",
    email: "not-an-email",
    message: "short",
  }), res);

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, {
    success: false,
    error: "Please check the form and try again.",
  });
  assert.equal(harness.sent.length, 0);
});

test("honeypot submissions succeed without sending or consuming a rate limit", async () => {
  const harness = createHarness();
  const res = responseRecorder();

  await harness.handler(request({ ...validPayload, _gotcha: "filled by bot" }), res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, message: "Message sent successfully." });
  assert.equal(harness.sent.length, 0);
  assert.equal(harness.getRateLimitCalls(), 0);
});

test("rate-limited requests return 429 without sending", async () => {
  const harness = createHarness({ rateLimit: async () => ({ success: false }) });
  const res = responseRecorder();

  await harness.handler(request(validPayload), res);

  assert.equal(res.statusCode, 429);
  assert.deepEqual(res.body, {
    success: false,
    error: "Too many messages. Please try again later.",
  });
  assert.equal(harness.sent.length, 0);
});

test("delivery failures return a generic 500 response without internal details", async () => {
  const harness = createHarness({
    sendEmail: async () => {
      throw new Error("provider token must not be exposed");
    },
  });
  const res = responseRecorder();
  const originalError = console.error;
  console.error = () => {};
  try {
    await harness.handler(request(validPayload), res);
  } finally {
    console.error = originalError;
  }

  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, {
    success: false,
    error: "We couldn't send your message. Please try again later.",
  });
  assert.ok(!JSON.stringify(res.body).includes("provider token"));
});

test("rejects non-same-origin and oversized requests", async () => {
  const harness = createHarness();
  const wrongOrigin = responseRecorder();
  await harness.handler(request(validPayload, {
    headers: { origin: "https://attacker.example" },
  }), wrongOrigin);
  assert.equal(wrongOrigin.statusCode, 400);
  assert.equal(harness.getRateLimitCalls(), 0);

  const oversized = responseRecorder();
  await harness.handler(request("x".repeat(25000)), oversized);
  assert.equal(oversized.statusCode, 413);
});

test("health endpoint returns status and rejects unsupported methods", () => {
  const getResponse = responseRecorder();
  healthHandler({ method: "GET" }, getResponse);
  assert.equal(getResponse.statusCode, 200);
  assert.deepEqual(getResponse.body, { status: "ok" });

  const postResponse = responseRecorder();
  healthHandler({ method: "POST" }, postResponse);
  assert.equal(postResponse.statusCode, 405);
});
