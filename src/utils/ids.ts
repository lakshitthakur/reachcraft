/**
 * ID generation utilities.
 *
 * Generates prefixed IDs for type-safe entity identification.
 */

import { nanoid } from 'nanoid';

const ID_LENGTH = 8;

export type EntityPrefix =
  | 'cnt'
  | 'cst'
  | 'grp'
  | 'aud'
  | 'evt'
  | 'inv'
  | 'irp'
  | 'rsp'
  | 'tpl'
  | 'log'
  | 'sup';

/**
 * Generate a new entity ID with the given prefix.
 */
export function generateId(prefix: EntityPrefix): string {
  return `${prefix}_${nanoid(ID_LENGTH)}`;
}
