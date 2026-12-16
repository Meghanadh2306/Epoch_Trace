/**
 * Client-side input validation helpers aligned with backend validation constraints.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
};

export const validateContactForm = (formData) => {
  const errors = {};
  const fullName = typeof formData?.fullName === 'string' ? formData.fullName.trim() : '';
  const email = typeof formData?.emailAddress === 'string' ? formData.emailAddress.trim() : '';
  const companyName = typeof formData?.companyName === 'string' ? formData.companyName.trim() : '';
  const message = typeof formData?.message === 'string' ? formData.message.trim() : '';

  if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!isValidEmail(email)) {
    errors.emailAddress = 'Please enter a valid work email address.';
  }

  if (companyName.length > 150) {
    errors.companyName = 'Company name must not exceed 150 characters.';
  }

  if (message.length < 10 || message.length > 2000) {
    errors.message = 'Please enter between 10 and 2000 characters describing your inquiry.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
