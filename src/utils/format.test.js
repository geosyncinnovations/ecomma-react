import { describe, it, expect } from 'vitest';
import { formatPrice } from './format.js';

describe('formatPrice', () => {
  it('formats numbers as USD', () => {
    expect(formatPrice(1234.5)).toBe('$1,234.50');
  });

  it('formats zero', () => {
    expect(formatPrice(0)).toBe('$0.00');
  });
});
