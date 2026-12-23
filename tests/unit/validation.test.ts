import { describe, it, expect } from 'vitest';
import {
  EmailSchema,
  PhoneSchema,
  NameSchema,
  ConsentChannelSchema,
  ConsentStatusSchema,
} from '../../src/utils/validation.js';

describe('EmailSchema', () => {
  it('accepts valid emails', () => {
    expect(EmailSchema.parse('test@example.com')).toBe('test@example.com');
  });

  it('trims whitespace', () => {
    expect(EmailSchema.parse('  test@example.com  ')).toBe('test@example.com');
  });

  it('lowercases emails', () => {
    expect(EmailSchema.parse('Test@Example.COM')).toBe('test@example.com');
  });

  it('rejects invalid emails', () => {
    expect(() => EmailSchema.parse('not-an-email')).toThrow();
  });

  it('rejects empty strings', () => {
    expect(() => EmailSchema.parse('')).toThrow();
  });
});

describe('PhoneSchema', () => {
  it('accepts E.164 phone numbers', () => {
    expect(PhoneSchema.parse('+61412345678')).toBe('+61412345678');
  });

  it('accepts numbers without + prefix', () => {
    expect(PhoneSchema.parse('61412345678')).toBe('61412345678');
  });

  it('rejects invalid phone numbers', () => {
    expect(() => PhoneSchema.parse('not-a-phone')).toThrow();
  });

  it('rejects numbers starting with 0', () => {
    expect(() => PhoneSchema.parse('0412345678')).toThrow();
  });

  it('trims whitespace', () => {
    expect(PhoneSchema.parse('  +61412345678  ')).toBe('+61412345678');
  });
});

describe('NameSchema', () => {
  it('accepts valid names', () => {
    expect(NameSchema.parse('Ada')).toBe('Ada');
  });

  it('trims whitespace', () => {
    expect(NameSchema.parse('  Ada  ')).toBe('Ada');
  });

  it('allows undefined', () => {
    expect(NameSchema.parse(undefined)).toBeUndefined();
  });

  it('rejects names over 200 characters', () => {
    expect(() => NameSchema.parse('a'.repeat(201))).toThrow();
  });
});

describe('ConsentChannelSchema', () => {
  it('accepts valid channels', () => {
    expect(ConsentChannelSchema.parse('email')).toBe('email');
    expect(ConsentChannelSchema.parse('sms')).toBe('sms');
    expect(ConsentChannelSchema.parse('whatsapp')).toBe('whatsapp');
  });

  it('rejects invalid channels', () => {
    expect(() => ConsentChannelSchema.parse('fax')).toThrow();
  });
});

describe('ConsentStatusSchema', () => {
  it('accepts valid statuses', () => {
    expect(ConsentStatusSchema.parse('verified')).toBe('verified');
    expect(ConsentStatusSchema.parse('pending')).toBe('pending');
    expect(ConsentStatusSchema.parse('revoked')).toBe('revoked');
    expect(ConsentStatusSchema.parse('expired')).toBe('expired');
  });

  it('rejects invalid statuses', () => {
    expect(() => ConsentStatusSchema.parse('approved')).toThrow();
  });
});
