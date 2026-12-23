import { describe, it, expect } from 'vitest';
import { generateId } from '../../src/utils/ids.js';

describe('generateId', () => {
  it('generates an ID with the correct prefix', () => {
    const id = generateId('cnt');
    expect(id).toMatch(/^cnt_/);
  });

  it('generates unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId('cnt')));
    expect(ids.size).toBe(100);
  });

  it('supports all entity prefixes', () => {
    const prefixes = [
      'cnt',
      'cst',
      'grp',
      'aud',
      'evt',
      'inv',
      'irp',
      'rsp',
      'tpl',
      'log',
      'sup',
    ] as const;

    for (const prefix of prefixes) {
      const id = generateId(prefix);
      expect(id).toMatch(new RegExp(`^${prefix}_`));
    }
  });

  it('generates IDs of expected length', () => {
    const id = generateId('cnt');
    // prefix (3) + underscore (1) + nanoid (8) = 12
    expect(id.length).toBe(12);
  });
});
