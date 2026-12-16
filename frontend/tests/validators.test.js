import { describe, it, expect } from 'vitest';
import { isValidEmail, validateContactForm } from '../src/utils/validators.js';

describe('Frontend Validators', () => {
  it('validates email addresses correctly', () => {
    expect(isValidEmail('user@epochtrace.in')).toBe(true);
    expect(isValidEmail('  team+ai@example.co.uk  ')).toBe(true);
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail(`${'a'.repeat(250)}@x.com`)).toBe(false);
  });

  it('validates contact form fields and returns specific errors', () => {
    const invalid = validateContactForm({
      fullName: 'A',
      emailAddress: 'bad',
      companyName: 'X',
      message: 'short',
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.fullName).toBeDefined();
    expect(invalid.errors.emailAddress).toBeDefined();
    expect(invalid.errors.message).toBeDefined();

    const valid = validateContactForm({
      fullName: 'Ananya Rao',
      emailAddress: 'ananya@example.com',
      companyName: 'Autonomous Systems',
      message: 'We require 20,000 labeled LiDAR frames for pedestrian detection.',
    });
    expect(valid.isValid).toBe(true);
    expect(valid.errors).toEqual({});
  });
});
