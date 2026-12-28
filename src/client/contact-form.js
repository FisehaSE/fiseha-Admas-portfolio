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
    alertBanner.textContent = message;
    alertBanner.className = `alert ${type}`;
    window.setTimeout(() => {
      alertBanner.classList.remove("success", "error");
      alertBanner.textContent = "";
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
      showAlert("Unable to send this message. Please contact me by email.", "error");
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
    buttonText.textContent = "Sending...";
    loadingSpinner.style.display = "block";

    try {
      await submitContactMessage(form.action, values);
      showAlert("Message sent successfully!", "success");
      form.reset();
      fields.forEach((field) => {
        clearError(field);
        field.blur();
      });
    } catch (error) {
      if (error instanceof ContactSubmissionError) {
        showAlert(error.message, "error");
      } else {
        console.error("Unexpected contact form failure.", error);
        showAlert("We couldn't send your message. Please use the email link instead.", "error");
      }
    } finally {
      isSubmitting = false;
      submitButton.disabled = false;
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

export function initEmailCopy() {
  const button = document.querySelector(".copy-email-button");
  const emailLink = document.querySelector("[data-email]");
  const status = document.getElementById("copy-email-status");
  if (!button || !emailLink || !status) return;

  let feedbackTimeout;
  const showFeedback = (message) => {
    status.textContent = message;
    window.clearTimeout(feedbackTimeout);
    feedbackTimeout = window.setTimeout(() => {
      status.textContent = "";
    }, 3500);
  };

  button.addEventListener("click", async () => {
    const email = emailLink.dataset.email;
    if (!email) throw new Error("The contact email address is missing.");
    try {
      await navigator.clipboard.writeText(email);
      showFeedback("Email address copied.");
    } catch (error) {
      console.error("Clipboard write failed.", error);
      window.prompt("Copy this email address:", email);
      showFeedback("Copy unavailable. Use the email link instead.");
    }
  });
}
