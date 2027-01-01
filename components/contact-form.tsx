"use client";

import { useState, type FormEvent } from "react";

const contactFunctionUrl = "https://vajghovhzlnklqfzkkpz.supabase.co/functions/v1/contact-message";

type FormStatus = "idle" | "sending" | "success" | "error" | "unconfigured";

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!publishableKey) {
      setStatus("unconfigured");
      setFeedback("Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY to enable messages.");
      return;
    }

    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    setStatus("sending");
    setFeedback("Sending your message…");

    try {
      const response = await fetch(contactFunctionUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: publishableKey,
          Authorization: `Bearer ${publishableKey}`,
        },
        body: JSON.stringify({ name, email, message }),
      });

      const responseBody = await response.text();
      let result: { ok?: boolean; error?: string } | null = null;
      try {
        result = responseBody ? JSON.parse(responseBody) as { ok?: boolean; error?: string } : null;
      } catch {
        // Keep non-JSON response bodies available in the HTTP error below.
      }

      if (!response.ok) {
        const details = result?.error ?? (responseBody || response.statusText || "No response body");
        throw new Error(`Contact request failed (HTTP ${response.status}): ${details}`);
      }
      if (!result?.ok) {
        throw new Error(`Contact request failed (HTTP ${response.status}): ${responseBody || "Unexpected response from the server"}`);
      }
      form.reset();
      setStatus("success");
      setFeedback("Your message was saved successfully.");
    } catch (error) {
      setStatus("error");
      setFeedback(error instanceof TypeError
        ? `Could not reach the contact service. Check the network and Edge Function CORS settings. ${error.message}`
        : error instanceof Error ? error.message : "Your message could not be sent. Please try again.");
    }
  }

  return (
    <div className="message-form-card bento-card">
      <div className="message-form-heading">
        <span className="card-label">SEND A MESSAGE</span>
        <span aria-hidden="true">↗</span>
      </div>
      <form className="contact-form" onSubmit={submitMessage}>
        <label htmlFor="contact-name">Name</label>
        <input id="contact-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={120} required />

        <label htmlFor="contact-email">Email</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />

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
