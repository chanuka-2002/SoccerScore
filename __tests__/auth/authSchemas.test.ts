import { describe, expect, it } from '@jest/globals';

import { loginSchema, registrationSchema } from '../../src/features/auth/schemas/authSchemas';

describe('authentication schemas', () => {
  it('rejects missing login credentials', () => {
    expect(loginSchema.safeParse({ username: '', password: '' }).success).toBe(false);
    expect(loginSchema.safeParse({ username: 'demo', password: 'secret' }).success).toBe(true);
  });

  it('requires valid registration fields, email and an eight-character password', () => {
    const validRegistration = {
      firstName: 'Alex',
      lastName: 'Forward',
      username: 'alex-forward',
      email: 'alex@example.com',
      password: 'password-123',
      confirmPassword: 'password-123',
    };

    expect(registrationSchema.safeParse(validRegistration).success).toBe(true);
    expect(registrationSchema.safeParse({ ...validRegistration, email: 'invalid' }).success).toBe(
      false,
    );
    expect(
      registrationSchema.safeParse({
        ...validRegistration,
        password: 'short',
        confirmPassword: 'short',
      }).success,
    ).toBe(false);
  });

  it('rejects each missing registration field', () => {
    const validRegistration: Record<string, string> = {
      firstName: 'Alex',
      lastName: 'Forward',
      username: 'alex-forward',
      email: 'alex@example.com',
      password: 'password-123',
      confirmPassword: 'password-123',
    };
    const requiredFields = [
      'firstName',
      'lastName',
      'username',
      'email',
      'password',
      'confirmPassword',
    ];

    for (const field of requiredFields) {
      const missingField = { ...validRegistration };
      delete missingField[field];
      expect(registrationSchema.safeParse(missingField).success).toBe(false);
    }
  });

  it('rejects blank required values and whitespace-only names, usernames and email', () => {
    const validRegistration = {
      firstName: 'Alex',
      lastName: 'Forward',
      username: 'alex-forward',
      email: 'alex@example.com',
      password: 'password-123',
      confirmPassword: 'password-123',
    };
    const requiredFields = [
      'firstName',
      'lastName',
      'username',
      'email',
      'password',
      'confirmPassword',
    ] as const;

    for (const field of requiredFields) {
      expect(registrationSchema.safeParse({ ...validRegistration, [field]: '' }).success).toBe(
        false,
      );
    }

    for (const field of ['firstName', 'lastName', 'username', 'email'] as const) {
      expect(registrationSchema.safeParse({ ...validRegistration, [field]: '   ' }).success).toBe(
        false,
      );
    }

    expect(
      registrationSchema.safeParse({
        ...validRegistration,
        password: '       ',
        confirmPassword: '       ',
      }).success,
    ).toBe(false);
  });

  it('rejects password confirmation mismatches', () => {
    const result = registrationSchema.safeParse({
      firstName: 'Alex',
      lastName: 'Forward',
      username: 'alex-forward',
      email: 'alex@example.com',
      password: 'password-123',
      confirmPassword: 'different-password',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes('confirmPassword'))).toBe(
        true,
      );
    }
  });
});
