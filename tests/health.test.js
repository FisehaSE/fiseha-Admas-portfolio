import test from "node:test";
import assert from "node:assert/strict";
import healthHandler from "../api/health.js";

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

test("health endpoint returns status and rejects unsupported methods", () => {
  const getResponse = responseRecorder();
  healthHandler({ method: "GET" }, getResponse);
  assert.equal(getResponse.statusCode, 200);
  assert.deepEqual(getResponse.body, { status: "ok" });

  const postResponse = responseRecorder();
  healthHandler({ method: "POST" }, postResponse);
  assert.equal(postResponse.statusCode, 405);
});
