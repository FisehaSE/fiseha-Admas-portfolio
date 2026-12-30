"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type FormStatus = "idle" | "sending" | "success" | "error" | "unconfigured";

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setFeedback("");

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !publishableKey) {
      setStatus("unconfigured");
      setFeedback("The contact form is not configured yet. Please contact me through one of the profiles listed here.");
      return;
    }

    const form = event.currentTarget;
    const fields = new FormData(form);
    const supabase = createClient(supabaseUrl, publishableKey);
    const { data, error } = await supabase.functions.invoke("contact-message", {
      body: {
        name: String(fields.get("name") ?? ""),
        email: String(fields.get("email") ?? ""),
        subject: String(fields.get("subject") ?? ""),
        message: String(fields.get("message") ?? ""),
        website: String(fields.get("website") ?? ""),
      },
    });

    if (error) {
      const statusCode = typeof error.context === "object" && error.context !== null && "status" in error.context
        ? Number(error.context.status)
        : 0;
      setStatus("error");
      setFeedback(statusCode === 429
        ? "Too many messages were sent recently. Please try again later."
        : "Your message could not be sent. Please try again later or use one of the profiles listed here.");
      return;
    }

    form.reset();
    setStatus("success");
    setFeedback(data?.notificationSent === false
      ? "Your message was saved, but the email notification could not be sent."
      : "Thanks. Your message was sent.");
  }

  return (
    <form className="contact-form" onSubmit={submitMessage}>
      <div className="form-heading"><span className="card-label">SEND A MESSAGE</span><span aria-hidden="true">✳</span></div>
      <label htmlFor="contact-name">Your name</label>
      <input id="contact-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={120} required />
      <label htmlFor="contact-email">Email address</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />
      <label htmlFor="contact-subject">Subject <span>(optional)</span></label>
      <input id="contact-subject" name="subject" type="text" minLength={5} maxLength={160} />
      <label htmlFor="contact-message">Message</label>
      <textarea id="contact-message" name="message" rows={5} maxLength={5000} required />
      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="button button-primary submit-button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}<span aria-hidden="true">↗</span>
      </button>
      <p className={`form-feedback form-feedback-${status}`} role="status" aria-live="polite">{feedback}</p>
    </form>
  );
}
