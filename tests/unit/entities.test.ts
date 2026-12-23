import { describe, it, expect } from 'vitest';
import { createContact, getContactDisplayName } from '../../src/modules/contacts/entity.js';
import { isValidTransition, canSendToContact } from '../../src/modules/consent/entity.js';
import type { ConsentRecord } from '../../src/modules/consent/entity.js';

describe('Contact entity', () => {
  describe('createContact', () => {
    it('creates a contact with default values', () => {
      const contact = createContact({ id: 'cnt_test123' });
      expect(contact.id).toBe('cnt_test123');
      expect(contact.firstName).toBeNull();
      expect(contact.status).toBe('active');
      expect(contact.tags).toEqual([]);
      expect(contact.createdAt).toBeDefined();
      expect(contact.updatedAt).toBeDefined();
    });

    it('allows overrides', () => {
      const contact = createContact({
        id: 'cnt_test123',
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
      });
      expect(contact.firstName).toBe('Ada');
      expect(contact.lastName).toBe('Lovelace');
      expect(contact.email).toBe('ada@example.com');
    });
  });

  describe('getContactDisplayName', () => {
    it('returns full name when both first and last are set', () => {
      const contact = createContact({
        id: 'cnt_test',
        firstName: 'Ada',
        lastName: 'Lovelace',
      });
      expect(getContactDisplayName(contact)).toBe('Ada Lovelace');
    });

    it('returns first name only when last is null', () => {
      const contact = createContact({ id: 'cnt_test', firstName: 'Ada' });
      expect(getContactDisplayName(contact)).toBe('Ada');
    });

    it('returns email when name is not set', () => {
      const contact = createContact({ id: 'cnt_test', email: 'ada@example.com' });
      expect(getContactDisplayName(contact)).toBe('ada@example.com');
    });

    it('returns phone when name and email are not set', () => {
      const contact = createContact({ id: 'cnt_test', phone: '+61412345678' });
      expect(getContactDisplayName(contact)).toBe('+61412345678');
    });

    it('returns ID when nothing else is set', () => {
      const contact = createContact({ id: 'cnt_test123' });
      expect(getContactDisplayName(contact)).toBe('cnt_test123');
    });
  });
});

describe('Consent entity', () => {
  describe('isValidTransition', () => {
    it('allows pending → verified', () => {
      expect(isValidTransition('pending', 'verified')).toBe(true);
    });

    it('allows pending → revoked', () => {
      expect(isValidTransition('pending', 'revoked')).toBe(true);
    });

    it('allows verified → revoked', () => {
      expect(isValidTransition('verified', 'revoked')).toBe(true);
    });

    it('allows verified → expired', () => {
      expect(isValidTransition('verified', 'expired')).toBe(true);
    });

    it('does not allow revoked → verified', () => {
      expect(isValidTransition('revoked', 'verified')).toBe(false);
    });

    it('does not allow expired → verified', () => {
      expect(isValidTransition('expired', 'verified')).toBe(false);
    });

    it('does not allow revoked → expired', () => {
      expect(isValidTransition('revoked', 'expired')).toBe(false);
    });
  });

  describe('canSendToContact', () => {
    it('returns true for verified consent', () => {
      const consent: ConsentRecord = {
        id: 'cst_test',
        contactId: 'cnt_test',
        channel: 'email',
        status: 'verified',
        purpose: 'event invitations',
        grantedAt: new Date().toISOString(),
        grantedBy: 'user',
        grantedVia: 'cli',
        expiresAt: null,
        revokedAt: null,
        revokedBy: null,
        revokedVia: null,
        evidence: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      expect(canSendToContact(consent)).toBe(true);
    });

    it('returns false for pending consent', () => {
      const consent: ConsentRecord = {
        id: 'cst_test',
        contactId: 'cnt_test',
        channel: 'email',
        status: 'pending',
        purpose: 'event invitations',
        grantedAt: null,
        grantedBy: null,
        grantedVia: null,
        expiresAt: null,
        revokedAt: null,
        revokedBy: null,
        revokedVia: null,
        evidence: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      expect(canSendToContact(consent)).toBe(false);
    });

    it('returns false for revoked consent', () => {
      const consent: ConsentRecord = {
        id: 'cst_test',
        contactId: 'cnt_test',
        channel: 'email',
        status: 'revoked',
        purpose: 'event invitations',
        grantedAt: new Date().toISOString(),
        grantedBy: 'user',
        grantedVia: 'cli',
        expiresAt: null,
        revokedAt: new Date().toISOString(),
        revokedBy: 'user',
        revokedVia: 'cli',
        evidence: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      expect(canSendToContact(consent)).toBe(false);
    });
  });
});
