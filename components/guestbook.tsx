"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type GuestbookMessage = {
  id: string;
  name: string;
  message: string;
  created_at: string;
};

function mergeMessages(current: GuestbookMessage[], incoming: GuestbookMessage[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  incoming.forEach((message) => byId.set(message.id, message));
  return [...byId.values()]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 50);
}

export function Guestbook() {
  const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loadingMessages, setLoadingMessages] = useState(supabaseConfigured);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(supabaseConfigured ? "" : "Guestbook is unavailable. Supabase is not configured.");
  const [feedbackKind, setFeedbackKind] = useState<"success" | "error" | "">(supabaseConfigured ? "" : "error");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const client = supabase;

    let active = true;
    const channel = client
      .channel("public-guestbook-messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (payload) => {
        const inserted = payload.new as GuestbookMessage;
        setMessages((current) => mergeMessages(current, [inserted]));
      })
      .subscribe();

    async function loadMessages() {
      const { data, error } = await client
        .from("messages")
        .select("id, name, message, created_at")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!active) return;
      if (error) {
        setFeedback("Could not load guestbook messages. Please try again later.");
        setFeedbackKind("error");
      } else {
        setMessages((current) => mergeMessages(current, data ?? []));
      }
      setLoadingMessages(false);
    }

    void loadMessages();
    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, []);

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanMessage = message.trim();
    if (!cleanName || cleanName.length > 120 || !cleanMessage || cleanMessage.length > 1000) {
      setFeedback("Enter a name up to 120 characters and a message up to 1000 characters.");
      setFeedbackKind("error");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFeedback("Guestbook is unavailable. Supabase is not configured.");
      setFeedbackKind("error");
      return;
    }

    setSubmitting(true);
    setFeedback("");
    setFeedbackKind("");
    const { data, error } = await supabase
      .from("messages")
      .insert({ name: cleanName, message: cleanMessage })
      .select("id, name, message, created_at")
      .single();
    setSubmitting(false);

    if (error) {
      setFeedback("Your message could not be saved. Please try again.");
      setFeedbackKind("error");
      return;
    }

    setMessages((current) => mergeMessages(current, [data]));
    setName("");
    setMessage("");
    setFeedback("Your message was added to the guestbook.");
    setFeedbackKind("success");
  }

  return (
    <div className="guestbook-layout">
      <div className="guestbook-card bento-card">
        <div className="message-form-heading">
          <span className="card-label">LEAVE A MESSAGE</span>
          <span aria-hidden="true">✳</span>
        </div>
        <form className="contact-form" onSubmit={submitMessage}>
          <label htmlFor="guestbook-name">Name</label>
          <input
            id="guestbook-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label htmlFor="guestbook-message">Message</label>
          <textarea
            id="guestbook-message"
            name="message"
            rows={4}
            maxLength={1000}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            required
          />

          <button className="message-submit" type="submit" disabled={submitting}>
            {submitting ? "Saving…" : "Sign guestbook"}
          </button>
          <p className={`form-feedback${feedbackKind ? ` form-feedback-${feedbackKind}` : ""}`} role="status" aria-live="polite">
            {feedback}
          </p>
        </form>
      </div>

      <div className="guestbook-entries" aria-live="polite" aria-busy={loadingMessages}>
        <h3>Recent messages</h3>
        {loadingMessages ? <p className="guestbook-empty">Loading messages…</p> : null}
        {!loadingMessages && messages.length === 0 ? <p className="guestbook-empty">Be the first to leave a message.</p> : null}
        <ol className="guestbook-list">
          {messages.map((entry) => (
            <li className="guestbook-entry bento-card" key={entry.id}>
              <div className="guestbook-entry-heading">
                <strong>{entry.name}</strong>
                <time dateTime={entry.created_at}>{new Date(entry.created_at).toLocaleString()}</time>
              </div>
              <p>{entry.message}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
