/**
 * Contact entity type definition.
 */

import type { EntityPrefix } from '../../utils/ids.js';

export const CONTACT_PREFIX: EntityPrefix = 'cnt';

export type ContactStatus = 'active' | 'archived';
export type PreferredChannel = 'email' | 'sms' | 'whatsapp' | 'telegram' | null;

export interface Contact {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  organisation: string | null;
  title: string | null;
  preferredChannel: PreferredChannel;
  notes: string | null;
  tags: string[];
  status: ContactStatus;
  source: string | null;
  sourceRef: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Create a new Contact with default values.
 */
export function createContact(overrides: Partial<Contact> & { id: string }): Contact {
  const now = new Date().toISOString();
  return {
    firstName: null,
    lastName: null,
    email: null,
    phone: null,
    organisation: null,
    title: null,
    preferredChannel: null,
    notes: null,
    tags: [],
    status: 'active',
    source: null,
    sourceRef: null,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

/**
 * Get the display name for a contact.
 */
export function getContactDisplayName(contact: Contact): string {
  const parts = [contact.firstName, contact.lastName].filter(Boolean);
  if (parts.length > 0) return parts.join(' ');
  if (contact.email) return contact.email;
  if (contact.phone) return contact.phone;
  return contact.id;
}
