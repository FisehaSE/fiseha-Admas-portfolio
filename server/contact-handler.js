import { z } from "zod";

const maxBodyBytes = 24 * 1024;
const successMessage = "Message sent successfully.";
const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  subject: z.string().trim().max(160).optional().default("").refine(
    (subject) => subject.length === 0 || subject.length >= 5,
  ),
  message: z.string().trim().min(10).max(5000),
  _gotcha: z.string().trim().max(200).optional().default(""),
}).strict();

function response(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(body);
}

function headerValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

function isSameOrigin(req) {
  const originHeader = headerValue(req.headers.origin);
  const host =
    headerValue(req.headers["x-forwarded-host"]) ??
    headerValue(req.headers.host);
  const protocol =
    headerValue(req.headers["x-forwarded-proto"]) ??
    (host?.startsWith("localhost") || host?.startsWith("127.0.0.1") ? "http" : "https");

  if (!originHeader || !host || !protocol) return false;

  try {
    const origin = new URL(originHeader);
    return origin.origin === originHeader && origin.origin === `${protocol}://${host}`;
  } catch {
    return false;
  }
}

async function readJsonBody(req) {
  const contentType = headerValue(req.headers["content-type"]);
  if (!/^application\/json(?:\s*;|$)/i.test(contentType ?? "")) {
    return { error: "invalid" };
  }

  const contentLength = Number(headerValue(req.headers["content-length"]));
  if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
    return { error: "too_large" };
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxBodyBytes) return { error: "too_large" };
    chunks.push(buffer);
  }

  try {
    return { body: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { error: "invalid" };
  }
}

function clientIp(req) {
  const forwarded = headerValue(req.headers["x-forwarded-for"]);
  const realIp = headerValue(req.headers["x-real-ip"]);
  return (forwarded ?? realIp ?? "unknown").split(",")[0].trim() || "unknown";
}

export function escapeEmailHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

export function createContactHandler({ sendEmail, rateLimit }) {
  return async function contactHandler(req, res) {
    if (req.method !== "POST") {
      response(res, 405, { success: false, error: "Method not allowed." });
      return;
    }

    if (!isSameOrigin(req)) {
      response(res, 400, { success: false, error: "Request origin is not allowed." });
      return;
    }

    let parsedRequest;
    try {
      parsedRequest = await readJsonBody(req);
    } catch {
      console.error("Contact request parsing failed.");
      response(res, 500, {
        success: false,
        error: "We couldn't send your message. Please try again later.",
      });
      return;
    }
    if (parsedRequest.error === "too_large") {
      response(res, 413, { success: false, error: "Request too large." });
      return;
    }
    if (parsedRequest.error) {
      response(res, 400, { success: false, error: "Please send a valid JSON request." });
      return;
    }

    if (
      parsedRequest.body &&
      typeof parsedRequest.body === "object" &&
      !Array.isArray(parsedRequest.body) &&
      typeof parsedRequest.body._gotcha === "string" &&
      parsedRequest.body._gotcha.trim()
    ) {
      response(res, 200, { success: true, message: successMessage });
      return;
    }

    let limit;
    try {
      limit = await rateLimit(clientIp(req));
    } catch {
      console.error("Contact rate-limit service failed.");
      response(res, 500, {
        success: false,
        error: "We couldn't send your message. Please try again later.",
      });
      return;
    }
    if (!limit.success) {
      response(res, 429, { success: false, error: "Too many messages. Please try again later." });
      return;
    }

    const validation = contactSchema.safeParse(parsedRequest.body);
    if (!validation.success) {
      response(res, 400, { success: false, error: "Please check the form and try again." });
      return;
    }

    const { name, email, subject, message } = validation.data;
    try {
      await sendEmail({
        name,
        email,
        subject,
        message,
        replyTo: email,
        html: [
          `<p><strong>Name:</strong> ${escapeEmailHtml(name)}</p>`,
          `<p><strong>Email:</strong> ${escapeEmailHtml(email)}</p>`,
          `<p><strong>Subject:</strong> ${escapeEmailHtml(subject || "(not provided)")}</p>`,
          `<p><strong>Message:</strong></p><pre>${escapeEmailHtml(message)}</pre>`,
        ].join(""),
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || "(not provided)"}\n\n${message}`,
      });
    } catch {
      console.error("Contact email delivery failed.");
      response(res, 500, {
        success: false,
        error: "We couldn't send your message. Please try again later.",
      });
      return;
    }

    response(res, 200, { success: true, message: successMessage });
  };
}
