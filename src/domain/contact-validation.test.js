import test from "node:test";
import assert from "node:assert/strict";
import { validateContactMessage } from "./contact-validation.js";

test("normalizes a valid contact DTO before submission", () => {
  const result = validateContactMessage({
    name: "  Fiseha  ",
    email: " fiseha@example.com ",
    subject: " Project inquiry ",
    message: " I would like to discuss a project. ",
  });

  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.values, {
    name: "Fiseha",
    email: "fiseha@example.com",
    subject: "Project inquiry",
    message: "I would like to discuss a project.",
  });
});

test("rejects missing, malformed, and over-limit values at the boundary", () => {
  const result = validateContactMessage({
    name: " ",
    email: "not-an-email",
    subject: "x".repeat(161),
    message: "x".repeat(5001),
  });

  assert.deepEqual(Object.keys(result.errors), ["name", "email", "subject", "message"]);
  assert.match(result.errors.name, /^Name must be at least/);
  assert.equal(result.values.name, "");
  assert.equal(result.values.subject.length, 161);
  assert.equal(result.values.message.length, 5001);
});

test("does not accept non-string field values", () => {
  const result = validateContactMessage({
    name: 42,
    email: null,
    subject: {},
    message: ["message"],
  });

  assert.equal(Object.keys(result.errors).length, 4);
  assert.deepEqual(result.values, {});
});

test("allows a blank optional subject", () => {
  const result = validateContactMessage({
    name: "Fiseha",
    email: "fiseha@example.com",
    subject: "",
    message: "A sufficiently long message.",
  });

  assert.deepEqual(result.errors, {});
  assert.equal(result.values.subject, "");
});
