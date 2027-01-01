"use client";

import { useState, type FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type FormStatus = "idle" | "sending" | "success" | "error" | "unconfigured";

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setStatus("unconfigured");
      setFeedback("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable messages.");
      return;
    }

    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    setStatus("sending");
    setFeedback("Sending your message…");

    try {
      const { data: result, error } = await supabase.functions.invoke("contact-message", {
        body: { name, email, message, website: String(formData.get("website") ?? "").trim() },
      });
      if (error) {
        if (error.context instanceof Response) {
          const responseBody = await error.context.clone().json().catch(() => null);
          if (responseBody && typeof responseBody === "object" && "error" in responseBody && typeof responseBody.error === "string") {
            throw new Error(responseBody.error);
          }
        }
        throw error;
      }
      if (!result?.ok) throw new Error(result?.error ?? "Your message could not be sent. Please try again.");
      form.reset();
      setStatus("success");
      setFeedback("Your message was saved successfully.");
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
