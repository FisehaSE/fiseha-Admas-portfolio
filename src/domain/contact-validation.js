const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldRules = {
  name: { label: "Name", minLength: 2, maxLength: 120 },
  email: { label: "Email address", minLength: 1, maxLength: 254 },
  subject: { label: "Subject", minLength: 5, maxLength: 160, optional: true },
  message: { label: "Message", minLength: 10, maxLength: 5000 },
};

/** Validate and normalize contact fields before they cross the service boundary. */
export function validateContactMessage(input) {
  const errors = {};
  const values = {};

  for (const [field, rule] of Object.entries(fieldRules)) {
    const value = input?.[field] ?? (rule.optional ? "" : undefined);
    if (typeof value !== "string") {
      errors[field] = `${rule.label} is required.`;
      continue;
    }

    const normalized = value.trim();
    values[field] = normalized;
    if (rule.optional && normalized.length === 0) continue;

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
