const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isPlainObject = (val) => Boolean(val) && typeof val === 'object' && !Array.isArray(val);

export const validateChatPayload = (body) => {
  if (!isPlainObject(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const { message } = body;
  if (typeof message !== 'string' || !message.trim()) {
    return { valid: false, error: 'Message must be a non-empty string.' };
  }

  const trimmed = message.trim();
  if (trimmed.length > 1000) {
    return { valid: false, error: 'Message must not exceed 1000 characters.' };
  }

  return { valid: true, value: { message: trimmed } };
};

export const validateContactPayload = (body) => {
  if (!isPlainObject(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const { fullName, emailAddress, companyName, serviceInterest, message } = body;

  if (typeof fullName !== 'string' || fullName.trim().length < 2 || fullName.trim().length > 120) {
    return { valid: false, error: 'Full name must be between 2 and 120 characters.' };
  }

  if (
    typeof emailAddress !== 'string' ||
    emailAddress.trim().length > 254 ||
    !EMAIL_REGEX.test(emailAddress.trim())
  ) {
    return { valid: false, error: 'A valid email address is required.' };
  }

  if (companyName !== undefined && companyName !== null && (typeof companyName !== 'string' || companyName.trim().length > 150)) {
    return { valid: false, error: 'Company name must be a string up to 150 characters.' };
  }

  if (serviceInterest !== undefined && serviceInterest !== null && (typeof serviceInterest !== 'string' || serviceInterest.trim().length > 100)) {
    return { valid: false, error: 'Service interest must be a string up to 100 characters.' };
  }

  if (typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 2000) {
    return { valid: false, error: 'Message must be between 10 and 2000 characters.' };
  }

  return {
    valid: true,
    value: {
      fullName: fullName.trim(),
      emailAddress: emailAddress.trim().toLowerCase(),
      companyName: typeof companyName === 'string' ? companyName.trim() : '',
      serviceInterest: typeof serviceInterest === 'string' && serviceInterest.trim() ? serviceInterest.trim() : 'General Inquiry',
      message: message.trim(),
    },
  };
};
