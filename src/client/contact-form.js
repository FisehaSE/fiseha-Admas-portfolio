import { validateContactMessage } from "../domain/contact-validation.js";
import { ContactSubmissionError, submitContactMessage } from "../services/contact-service.js";

const fieldNames = ["name", "email", "subject", "message"];

export function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const submitButton = form.querySelector(".submit-btn");
  const buttonText = form.querySelector(".btn-text");
  const loadingSpinner = form.querySelector(".loading");
  const alertBanner = document.getElementById("alert");
  const honeypot = form.querySelector(".honeypot");
  const fields = fieldNames.map((name) => form.elements.namedItem(name));
  const errorElements = Object.fromEntries(
    fieldNames.map((name) => [name, document.getElementById(`${name}Error`)]),
  );

  if (
    !(submitButton instanceof HTMLButtonElement) ||
    !buttonText ||
    !loadingSpinner ||
    !alertBanner ||
    !(honeypot instanceof HTMLInputElement) ||
    fields.some((field) => !(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) ||
    Object.values(errorElements).some((element) => !element)
  ) {
    throw new Error("Contact form markup is incomplete.");
  }

  let isSubmitting = false;
  let alertTimeoutId;

  const clearError = (field) => {
    const error = errorElements[field.name];
    error.textContent = "";
    error.style.display = "none";
    field.removeAttribute("aria-invalid");
  };

  const showError = (field, message) => {
    const error = errorElements[field.name];
    error.textContent = message;
    error.style.display = "block";
    field.setAttribute("aria-invalid", "true");
  };

  const showAlert = (message, type) => {
    window.clearTimeout(alertTimeoutId);
    alertBanner.textContent = message;
    alertBanner.className = `alert ${type}`;
    alertTimeoutId = window.setTimeout(() => {
      alertBanner.classList.remove("success", "error");
      alertBanner.textContent = "";
      alertTimeoutId = undefined;
    }, 5000);
  };

  const validate = () => {
    const { values, errors } = validateContactMessage(
      Object.fromEntries(fields.map((field) => [field.name, field.value])),
    );
    fields.forEach((field) => {
      if (errors[field.name]) showError(field, errors[field.name]);
      else clearError(field);
    });
    return { values, errors };
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (honeypot.value) {
      showAlert("Unable to send this message. Please try again later.", "error");
      return;
    }

    const { values, errors } = validate();
    if (Object.keys(errors).length) {
      fields.find((field) => field.getAttribute("aria-invalid") === "true")?.focus();
      showAlert("Please correct the errors in the form.", "error");
      return;
    }

    isSubmitting = true;
    submitButton.disabled = true;
    form.setAttribute("aria-busy", "true");
    buttonText.textContent = "Sending...";
    loadingSpinner.style.display = "block";

    try {
      const formData = new FormData(form);
      for (const field of fields) formData.set(field.name, values[field.name]);
      const result = await submitContactMessage(form.action, formData);
      showAlert(result.message || "Thanks for your message. I’ll get back to you soon.", "success");
      form.reset();
      fields.forEach((field) => {
        clearError(field);
        field.blur();
      });
    } catch (error) {
      const failure = error instanceof ContactSubmissionError
        ? error
        : new ContactSubmissionError(
          "The contact form couldn't complete the request. Please try again later.",
          { code: "UNEXPECTED_CLIENT_ERROR", cause: error },
        );
      console.error("Contact form submission failed.", {
        code: failure.code,
        status: failure.status,
        causeName: failure.cause?.name,
      });
      fields.forEach((field) => {
        if (failure.fieldErrors[field.name]) showError(field, failure.fieldErrors[field.name]);
      });
      showAlert(failure.message, "error");
    } finally {
      isSubmitting = false;
      submitButton.disabled = false;
      form.removeAttribute("aria-busy");
      buttonText.textContent = "Send Message";
      loadingSpinner.style.display = "none";
    }
  });

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.value.trim() === "") {
        clearError(field);
        return;
      }
      const { errors } = validateContactMessage({ [field.name]: field.value });
      if (errors[field.name]) showError(field, errors[field.name]);
      else clearError(field);
    });
    field.addEventListener("blur", () => {
      const { errors } = validateContactMessage({ [field.name]: field.value });
      if (errors[field.name]) showError(field, errors[field.name]);
      else clearError(field);
    });
  });
}
