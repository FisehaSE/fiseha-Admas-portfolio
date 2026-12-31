"use client";

import { useState, type FormEvent } from "react";

type FormStatus = "idle" | "sending" | "success" | "saved" | "error" | "unconfigured";
type SupabaseReply = { ok?: boolean; notificationSent?: boolean; error?: string };

const endpoint = process.env.NEXT_PUBLIC_SUPABASE_FUNCTION_URL;

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (!endpoint) {
      setStatus("unconfigured");
      setFeedback("The Supabase contact endpoint has not been configured yet.");
      return;
    }

    const data = new FormData(form);
    setStatus("sending");
    setFeedback("Sending your message…");

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      const result = await response.json() as SupabaseReply;

      if (!response.ok || result.error) throw new Error(result.error || "Your message could not be sent. Please try again.");
      form.reset();
      if (result.notificationSent === false) {
        setStatus("saved");
        setFeedback("Your message was saved, but its email notification could not be sent.");
      } else {
        setStatus("success");
        setFeedback("Your message was sent successfully.");
      }
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof Error ? error.message : "Your message could not be sent. Please try again.");
    }
  }

  return (
    <div className="message-form-card bento-card">
      <div className="message-form-heading">
        <span className="card-label">SEND A MESSAGE</span>
        <span aria-hidden="true">↗</span>
      </div>
      <form className="contact-form" onSubmit={submitMessage}>
        <div className="honeypot-field" aria-hidden="true">
          <label htmlFor="contact-website">Leave this field empty</label>
          <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <label htmlFor="contact-name">Name</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={120} required />

        <label htmlFor="contact-email">Email</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />

        <label htmlFor="contact-subject">Subject <span>(optional)</span></label>
        <input id="contact-subject" name="subject" type="text" maxLength={160} />

        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" name="message" minLength={1} maxLength={5000} rows={5} required />

        <button className="message-submit" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className={`form-feedback form-feedback-${status}`} role="status" aria-live="polite">{feedback}</p>
      </form>
    </div>
  );
}
