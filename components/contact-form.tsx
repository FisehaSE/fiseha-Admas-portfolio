"use client";

import { FormEvent, useState } from "react";
import { ArrowIcon } from "@/components/arrow-icon";

type FormStatus = "idle" | "sending" | "success" | "error";
const formEndpoint = "[TODO: FORM_ENDPOINT]";

export function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const fields = new FormData(form);
    if (fields.get("_gotcha")) {
      setStatus("success");
      setFeedback("Thanks. Your message was sent.");
      form.reset();
      return;
    }
    if (!formEndpoint.startsWith("https://formspree.io/f/")) {
      setStatus("error");
      setFeedback("The contact form is not configured yet. Please email me directly.");
      return;
    }

    setStatus("sending");
    setFeedback("Sending your message…");
    try {
      const response = await fetch(formEndpoint, {
        method: "POST",
        body: fields,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Form submission failed");
      form.reset();
      setStatus("success");
      setFeedback("Thanks. Your message was sent.");
    } catch {
      setStatus("error");
      setFeedback("Your message could not be sent. Please try again or email me directly.");
    }
  }

  return (
    <form className="contact-form" onSubmit={submitMessage}>
      <div className="form-heading"><span className="card-label">SEND A MESSAGE</span><span aria-hidden="true">✳</span></div>
      <label htmlFor="contact-name">Your name</label>
      <input id="contact-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={120} required />
      <label htmlFor="contact-email">Email address</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} required />
      <label htmlFor="contact-subject">Subject <span>(optional)</span></label>
      <input id="contact-subject" name="subject" type="text" maxLength={160} />
      <label htmlFor="contact-message">Message</label>
      <textarea id="contact-message" name="message" rows={5} minLength={10} maxLength={5000} required />
      <div className="honeypot-field" aria-hidden="true">
        <label htmlFor="contact-gotcha">Leave this field empty</label>
        <input id="contact-gotcha" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="button button-primary submit-button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"}<ArrowIcon />
      </button>
      <p className={`form-feedback form-feedback-${status}`} role="status" aria-live="polite">{feedback}</p>
    </form>
  );
}
