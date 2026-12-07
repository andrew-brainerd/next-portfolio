import { describe, expect, it } from 'vitest';

import { isPlainKey, isTypingTarget } from './keyboard';

const element = (inField: boolean) => ({ closest: (selector: string) => (inField && selector.includes('input') ? {} : null) });
const key = (k: string, mods: Partial<Record<'metaKey' | 'ctrlKey' | 'altKey', boolean>> = {}) => ({
  key: k,
  metaKey: false,
  ctrlKey: false,
  altKey: false,
  ...mods
});

describe('isTypingTarget', () => {
  it('is true inside a text field and false elsewhere', () => {
    expect(isTypingTarget(element(true) as unknown as EventTarget)).toBe(true);
    expect(isTypingTarget(element(false) as unknown as EventTarget)).toBe(false);
    expect(isTypingTarget({} as EventTarget)).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe('isPlainKey', () => {
  it('matches the letter in either case, without Cmd, Ctrl or Alt', () => {
    expect(isPlainKey(key('D'), 'd')).toBe(true);
    expect(isPlainKey(key('d', { metaKey: true }), 'd')).toBe(false);
    expect(isPlainKey(key('d', { altKey: true }), 'd')).toBe(false);
    expect(isPlainKey(key('f'), 'd')).toBe(false);
  });
});
