import { describe, expect, it } from 'vitest';
import { cn, clamp, formatBytes, getInitials, scoreBand } from './utils';

describe('cn', () => {
  it('merges class names and resolves Tailwind conflicts', () => {
    const isHidden = false;
    expect(cn('p-2', 'p-4')).toBe('p-4');
    expect(cn('text-sm', isHidden && 'hidden', 'font-bold')).toBe(
      'text-sm font-bold',
    );
  });
});

describe('clamp', () => {
  it('constrains values to the given range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(42, 0, 10)).toBe(10);
  });
});

describe('formatBytes', () => {
  it('formats byte counts into human-readable units', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1.0 KB');
    expect(formatBytes(1_500_000)).toBe('1.4 MB');
  });
});

describe('getInitials', () => {
  it('derives up to two uppercase initials', () => {
    expect(getInitials('Ada Lovelace')).toBe('AL');
    expect(getInitials('cher')).toBe('C');
    expect(getInitials('  ')).toBe('?');
    expect(getInitials('Jean Luc Picard')).toBe('JP');
  });
});

describe('scoreBand', () => {
  it('bands scores consistently — the single source of truth for every score display', () => {
    expect(scoreBand(100)).toBe('success');
    expect(scoreBand(75)).toBe('success');
    expect(scoreBand(74)).toBe('warning');
    expect(scoreBand(50)).toBe('warning');
    expect(scoreBand(49)).toBe('destructive');
    expect(scoreBand(0)).toBe('destructive');
  });
});
