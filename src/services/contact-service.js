const requestTimeoutMs = 15_000;

export class ContactSubmissionError extends Error {
  constructor(message, options = {}) {
    super(message, options);
    this.name = "ContactSubmissionError";
    this.fieldErrors = options.fieldErrors ?? {};
  }
}

function fieldErrorsFrom(result) {
  if (!Array.isArray(result?.errors)) return {};

  return result.errors.reduce((fieldErrors, error) => {
    if (typeof error?.field !== "string" || typeof error?.message !== "string") return fieldErrors;
    fieldErrors[error.field] = fieldErrors[error.field]
      ? `${fieldErrors[error.field]} ${error.message}`
      : error.message;
    return fieldErrors;
  }, {});
}

function responseErrorMessage(result, status) {
  const messages = Array.isArray(result?.errors)
    ? result.errors
      .map((error) => error?.message)
      .filter((message) => typeof message === "string" && message.trim())
    : [];
  if (messages.length) return messages.join(" ");
  if (typeof result?.error === "string" && result.error.trim()) return result.error;
  if (typeof result?.error?.message === "string" && result.error.message.trim()) {
    return result.error.message;
  }
  if (typeof result?.message === "string" && result.message.trim()) return result.message;
  return `Formspree couldn't accept your message (HTTP ${status}). Please try again.`;
}

/** Submit a validated contact form as FormData to its configured Formspree endpoint. */
export async function submitContactMessage(endpoint, formData) {
  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch (error) {
    const message =
      error?.name === "TimeoutError"
        ? "Sending timed out. Please try again."
        : "We couldn't send your message. Please check your connection and try again.";
    throw new ContactSubmissionError(message, { cause: error });
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    const message = response.ok
      ? "Formspree returned an invalid response. Please try again."
      : `Formspree couldn't accept your message (HTTP ${response.status}). Please try again.`;
    throw new ContactSubmissionError(message, { cause: error });
  }

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new ContactSubmissionError("Formspree returned an invalid response.");
  }
  if (!response.ok || result.ok === false) {
    throw new ContactSubmissionError(responseErrorMessage(result, response.status), {
      fieldErrors: fieldErrorsFrom(result),
    });
  }
  return result;
}
