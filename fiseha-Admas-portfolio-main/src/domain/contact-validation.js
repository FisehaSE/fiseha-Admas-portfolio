const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldRules = {
  name: { label: "Company / Organization Name", minLength: 2, maxLength: 120 },
  email: { label: "Email address", minLength: 1, maxLength: 254 },
  subject: { label: "Subject", minLength: 5, maxLength: 160 },
  message: { label: "Message", minLength: 10, maxLength: 500 },
};

/** Validate and normalize contact fields before they cross the service boundary. */
export function validateContactMessage(input) {
  const errors = {};
  const values = {};

  for (const [field, rule] of Object.entries(fieldRules)) {
    const value = input?.[field];
    if (typeof value !== "string") {
      errors[field] = `${rule.label} is required.`;
      continue;
    }

    const normalized = value.trim();
    values[field] = normalized;
    if (normalized.length < rule.minLength) {
      errors[field] = `${rule.label} must be at least ${rule.minLength} characters.`;
    } else if (normalized.length > rule.maxLength) {
      errors[field] = `${rule.label} cannot exceed ${rule.maxLength} characters.`;
    } else if (field === "email" && !emailPattern.test(normalized)) {
      errors[field] = "Please enter a valid email address.";
    }
  }

  return { values, errors };
}
