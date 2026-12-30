import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://fisehase.github.io",
  "http://localhost:3000",
]);

function corsHeaders(origin: string) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function respond(body: Record<string, unknown>, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character] ?? character);
}

async function fingerprintFor(request: Request) {
  const forwarded = request.headers.get("cf-connecting-ip")
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  const bytes = new TextEncoder().encode(forwarded);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (request) => {
  const origin = request.headers.get("Origin") ?? "";
  if (!allowedOrigins.has(origin)) {
    return new Response("Origin not allowed", { status: 403, headers: { "Vary": "Origin" } });
  }
  const headers = corsHeaders(origin);

  if (request.method === "OPTIONS") return new Response("ok", { headers });
  if (request.method !== "POST") return respond({ error: "Method not allowed" }, 405, headers);

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 20_000) return respond({ error: "Message is too large" }, 413, headers);

  let input: Record<string, unknown>;
  try {
    input = await request.json();
  } catch {
    return respond({ error: "Invalid request" }, 400, headers);
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const subject = typeof input.subject === "string" ? input.subject.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  const website = typeof input.website === "string" ? input.website.trim() : "";

  if (website) return respond({ ok: true, notificationSent: true }, 200, headers);
  if (name.length < 2 || name.length > 120) return respond({ error: "Enter a name between 2 and 120 characters" }, 400, headers);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return respond({ error: "Enter a valid email address" }, 400, headers);
  if (subject.length > 160) return respond({ error: "Subject is too long" }, 400, headers);
  if (!message || message.length > 5000) return respond({ error: "Enter a message under 5000 characters" }, 400, headers);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const recipient = Deno.env.get("CONTACT_TO_EMAIL");
  const sender = Deno.env.get("RESEND_FROM_EMAIL");
  if (!supabaseUrl || !serviceKey || !resendKey || !recipient || !sender) {
    console.error("Contact function is missing one or more required secrets");
    return respond({ error: "Contact service is not configured" }, 503, headers);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: allowed, error: limitError } = await supabase.rpc("consume_contact_rate_limit", {
    p_fingerprint: await fingerprintFor(request),
    p_max_requests: 5,
    p_window_seconds: 600,
  });
  if (limitError) {
    console.error("Rate limit check failed");
    return respond({ error: "Message service is temporarily unavailable" }, 503, headers);
  }
  if (!allowed) return respond({ error: "Too many messages. Please try again later." }, 429, headers);

  const { data: saved, error: saveError } = await supabase
    .from("contact_messages")
    .insert({ name, email, subject, message })
    .select("id")
    .single();
  if (saveError || !saved) {
    console.error("Message could not be saved");
    return respond({ error: "Message could not be saved" }, 503, headers);
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject || "No subject");
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");
  const mailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: sender,
      to: [recipient],
      reply_to: email,
      subject: `Portfolio message: ${subject || "New message"}`,
      text: `From: ${name} <${email}>\nSubject: ${subject || "No subject"}\n\n${message}`,
      html: `<h2>New portfolio message</h2><p><strong>From:</strong> ${safeName} &lt;${safeEmail}&gt;</p><p><strong>Subject:</strong> ${safeSubject}</p><p>${safeMessage}</p>`,
    }),
  });

  if (!mailResponse.ok) {
    console.error("Message saved but email notification failed", mailResponse.status);
    return respond({ ok: true, notificationSent: false }, 202, headers);
  }

  return respond({ ok: true, notificationSent: true }, 200, headers);
});
