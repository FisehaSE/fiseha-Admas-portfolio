const contactEndpointPattern = /^\/f\/[a-z0-9]+$/i;
const requestTimeoutMs = 15_000;

export class ContactSubmissionError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ContactSubmissionError";
  }
}

/** Submit a validated contact DTO only to the configured Formspree endpoint. */
export async function submitContactMessage(endpoint, values) {
  let url;
  try {
    url = new URL(endpoint);
  } catch {
    throw new ContactSubmissionError("The contact form is not configured correctly.");
  }

  if (
    url.protocol !== "https:" ||
    url.hostname !== "formspree.io" ||
    !contactEndpointPattern.test(url.pathname) ||
    url.search ||
    url.hash
  ) {
    throw new ContactSubmissionError("The contact form is not configured correctly.");
  }

  const body = new FormData();
  for (const [field, value] of Object.entries(values)) body.set(field, value);

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      body,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch (error) {
    const message =
      error instanceof DOMException && error.name === "TimeoutError"
        ? "Sending timed out. Please try again or use the email link."
        : "We couldn't send your message. Please check your connection or use the email link.";
    throw new ContactSubmissionError(message, { cause: error });
  }

  if (response.ok) return;
  if (response.status === 429) {
    throw new ContactSubmissionError("Too many attempts. Please wait a moment before trying again.");
  }
  if (response.status >= 500) {
    throw new ContactSubmissionError("The contact service is temporarily unavailable. Please try again later.");
  }
  throw new ContactSubmissionError("The contact service couldn't accept your message. Please use the email link.");
}
