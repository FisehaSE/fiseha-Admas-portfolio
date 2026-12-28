import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { Resend } from "resend";
import { createContactHandler } from "../server/contact-handler.js";

let limiter;
let mailer;

async function rateLimit(ip) {
  limiter ??= new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(5, "10 m"),
    prefix: "portfolio:contact",
  });
  const result = await limiter.limit(ip);
  return { success: result.success };
}

async function sendEmail({ replyTo, html, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) throw new Error("Contact email configuration is incomplete.");

  mailer ??= new Resend(apiKey);
  const result = await mailer.emails.send({
    from,
    to,
    replyTo,
    subject: "New portfolio contact message",
    html,
    text,
  });
  if (result.error) throw new Error("Resend could not deliver the message.");
}

export const config = { api: { bodyParser: false } };

export default createContactHandler({ sendEmail, rateLimit });
