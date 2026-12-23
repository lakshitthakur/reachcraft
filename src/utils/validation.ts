/**
 * Shared validation schemas using Zod.
 */

import { z } from 'zod';

/**
 * Validate an email address.
 */
export const EmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Invalid email address')
  .max(320);

/**
 * Validate a phone number in E.164 format.
 */
export const PhoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[1-9]\d{1,14}$/, 'Phone number must be in E.164 format (e.g., +61412345678)');

/**
 * Validate a contact name field.
 */
export const NameSchema = z
  .string()
  .trim()
  .max(200, 'Name must be 200 characters or less')
  .optional();

/**
 * Consent channel types.
 */
export const ConsentChannelSchema = z.enum([
  'email',
  'sms',
  'whatsapp',
  'telegram',
  'instagram',
  'messenger',
]);

/**
 * Consent status values.
 */
export const ConsentStatusSchema = z.enum(['verified', 'pending', 'revoked', 'expired']);

/**
 * Contact status values.
 */
export const ContactStatusSchema = z.enum(['active', 'archived']);

/**
 * Preferred channel values.
 */
export const PreferredChannelSchema = z.enum(['email', 'sms', 'whatsapp', 'telegram']).nullable();

/**
 * Event status values.
 */
export const EventStatusSchema = z.enum(['draft', 'published', 'cancelled', 'completed']);

/**
 * RSVP status values.
 */
export const RsvpStatusSchema = z.enum(['pending', 'going', 'maybe', 'declined']);

/**
 * Invitation status values.
 */
export const InvitationStatusSchema = z.enum(['draft', 'scheduled', 'sent', 'cancelled']);

/**
 * ISO 8601 datetime string.
 */
export const DateTimeSchema = z.string().datetime({ message: 'Must be a valid ISO 8601 datetime' });
