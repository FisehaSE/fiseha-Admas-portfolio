const requestTimeoutMs = 15_000;

export class ContactSubmissionError extends Error {
  constructor(message, options = {}) {
    super(message, options);
    this.name = "ContactSubmissionError";
    this.fieldErrors = options.fieldErrors ?? {};
    this.code = options.code ?? "CONTACT_SUBMISSION_FAILED";
    this.status = options.status;
  }
}

function validFormspreeEndpoint(endpoint) {
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:"
      && url.hostname === "formspree.io"
      && /^\/f\/[^/]+$/.test(url.pathname)
      && !url.search
      && !url.hash;
  } catch {
    return false;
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

function responseFailure(status, result) {
  if (status === 429) {
    return {
      code: "RATE_LIMITED",
      message: "Too many messages were sent recently. Please wait a few minutes and try again.",
    };
  }
  if (status === 404 || status === 405) {
    return {
      code: "CONTACT_CONFIGURATION",
      message: "The contact form is temporarily unavailable. Please use one of the profile links instead.",
    };
  }
  if (status === 401 || status === 403) {
    return {
      code: "CONTACT_CONFIGURATION",
      message: "The contact form is not enabled for this website yet. Please use one of the profile links instead.",
    };
  }
  if (status === 408 || status === 413) {
    return {
      code: status === 413 ? "MESSAGE_TOO_LARGE" : "SERVICE_TIMEOUT",
      message: status === 413
        ? "Your message is too long to send. Please shorten it and try again."
        : "The contact service took too long to respond. Please try again.",
    };
  }
  if (status >= 500) {
    return {
      code: "SERVICE_UNAVAILABLE",
      message: "The contact service is temporarily unavailable. Please try again later.",
    };
  }

  const messages = Array.isArray(result?.errors)
    ? result.errors
      .map((error) => error?.message)
      .filter((message) => typeof message === "string" && message.trim())
    : [];
  const providerMessage = messages.length
    ? messages.join(" ")
    : typeof result?.error === "string" && result.error.trim()
      ? result.error
      : typeof result?.error?.message === "string" && result.error.message.trim()
        ? result.error.message
        : typeof result?.message === "string" && result.message.trim()
          ? result.message
          : "";

  if (status === 400 || status === 422) {
    return {
      code: "VALIDATION_FAILED",
      message: providerMessage || "Please check your details and try sending the message again.",
    };
  }
  return {
    code: "FORM_REJECTED",
    message: providerMessage || `The contact service couldn't accept your message (HTTP ${status}). Please try again.`,
  };
}

function requestFailure(error) {
  if (error?.name === "TimeoutError" || error?.name === "AbortError") {
    return {
      code: "REQUEST_TIMEOUT",
      message: "Sending timed out. Please try again.",
    };
  }
  if (error instanceof TypeError) {
    return {
      code: "NETWORK_OR_CORS",
      message: "We couldn't reach the contact service. Check your connection and try again. If you're online, the service or website settings may be blocking the request.",
    };
  }
  return {
    code: "REQUEST_FAILED",
    message: "The contact form couldn't complete the request. Please try again later.",
  };
}

/** Submit a validated contact form as FormData to its configured Formspree endpoint. */
export async function submitContactMessage(endpoint, formData) {
  if (!validFormspreeEndpoint(endpoint)) {
    throw new ContactSubmissionError(
      "The contact form is not configured correctly. Please use one of the profile links instead.",
      { code: "CONTACT_CONFIGURATION" },
    );
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
  } catch (error) {
    const failure = requestFailure(error);
    throw new ContactSubmissionError(failure.message, { ...failure, cause: error });
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    if (!response.ok) {
      const failure = responseFailure(response.status);
      throw new ContactSubmissionError(failure.message, {
        ...failure,
        status: response.status,
        cause: error,
      });
    }
    throw new ContactSubmissionError("The contact service returned an invalid response. Please try again.", {
      code: "INVALID_RESPONSE",
      status: response.status,
      cause: error,
    });
  }

  if (!result || typeof result !== "object" || Array.isArray(result)) {
    throw new ContactSubmissionError("The contact service returned an invalid response. Please try again.", {
      code: "INVALID_RESPONSE",
      status: response.status,
    });
  }
  if (!response.ok || result.ok === false) {
    const failure = responseFailure(response.status, result);
    throw new ContactSubmissionError(failure.message, {
      ...failure,
      status: response.status,
      fieldErrors: response.status === 400 || response.status === 422 ? fieldErrorsFrom(result) : {},
    });
  }
  if (result.ok !== true) {
    throw new ContactSubmissionError("The contact service returned an invalid response. Please try again.", {
      code: "INVALID_RESPONSE",
      status: response.status,
    });
  }
  return result;
}
