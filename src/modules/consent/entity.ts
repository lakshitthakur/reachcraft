/**
 * Consent record entity type definition.
 */

import type { EntityPrefix } from '../../utils/ids.js';

export const CONSENT_PREFIX: EntityPrefix = 'cst';

export type ConsentChannel =
  | 'email'
  | 'sms'
  | 'whatsapp'
  | 'telegram'
  | 'instagram'
  | 'messenger';

export type ConsentStatus = 'verified' | 'pending' | 'revoked' | 'expired';

export type ConsentGrantVia = 'form' | 'phone' | 'in-person' | 'import' | 'cli' | 'api';

export interface ConsentRecord {
  id: string;
  contactId: string;
  channel: ConsentChannel;
  status: ConsentStatus;
  purpose: string;
  grantedAt: string | null;
  grantedBy: string | null;
  grantedVia: ConsentGrantVia | null;
  expiresAt: string | null;
  revokedAt: string | null;
  revokedBy: string | null;
  revokedVia: ConsentGrantVia | null;
  evidence: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Valid consent status transitions.
 */
const VALID_TRANSITIONS: Record<ConsentStatus, ConsentStatus[]> = {
  pending: ['verified', 'revoked'],
  verified: ['revoked', 'expired'],
  revoked: [],
  expired: [],
};

/**
 * Check if a consent status transition is valid.
 */
export function isValidTransition(from: ConsentStatus, to: ConsentStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Check if a consent record allows sending on its channel.
 */
export function canSendToContact(consent: ConsentRecord): boolean {
  return consent.status === 'verified';
}
