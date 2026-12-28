const requestTimeoutMs = 15_000;

export class ContactSubmissionError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "ContactSubmissionError";
  }
}

/** Submit a validated contact DTO to this deployment's contact API. */
export async function submitContactMessage(endpoint, values) {
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      body: JSON.stringify(values),
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch (error) {
    const message =
      error instanceof DOMException && error.name === "TimeoutError"
        ? "Sending timed out. Please try again."
        : "We couldn't send your message. Please check your connection and try again.";
    throw new ContactSubmissionError(message, { cause: error });
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new ContactSubmissionError("The contact service returned an invalid response.", { cause: error });
  }

  if (response.ok && result.success === true) return result;
  if (response.status === 429) {
    throw new ContactSubmissionError(result.error || "Too many attempts. Please wait a moment before trying again.");
  }
  if (response.status === 400) {
    throw new ContactSubmissionError(result.error || "Please correct the errors in the form.");
  }
  if (response.status >= 500) {
    throw new ContactSubmissionError(result.error || "The contact service is temporarily unavailable. Please try again later.");
  }
  throw new ContactSubmissionError(result.error || "The contact service couldn't accept your message. Please try again.");
}
