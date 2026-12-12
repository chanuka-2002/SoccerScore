import { describe, expect, it } from '@jest/globals';
import {
  profileDisplayName,
  profileFieldValue,
  profileInitials,
} from '../../src/features/settings/profileDisplay';

describe('settings profile display helpers', () => {
  it('uses trimmed first and last name for the profile label', () => {
    expect(profileDisplayName({ firstName: ' Ada ', lastName: ' Lovelace ' })).toBe('Ada Lovelace');
  });

  it('falls back to username when optional name fields are missing', () => {
    expect(profileDisplayName({ username: 'ada_l' })).toBe('ada_l');
  });

  it('returns initials only when name information exists', () => {
    expect(profileInitials({ firstName: 'Ada', lastName: 'Lovelace' })).toBe('AL');
    expect(profileInitials({ username: 'ada_l' })).toBeNull();
  });

  it('provides safe text for a missing optional profile field', () => {
    expect(profileFieldValue(undefined)).toBe('Not provided');
    expect(profileFieldValue('  ')).toBe('Not provided');
    expect(profileFieldValue('ada@example.test')).toBe('ada@example.test');
  });
});
