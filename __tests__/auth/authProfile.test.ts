import { describe, expect, it } from '@jest/globals';

import { mapDummyJsonProfile } from '../../src/services/authApi';

describe('DummyJSON profile mapping', () => {
  it('retains only the explicit SoccerScore profile allowlist', () => {
    const profile = mapDummyJsonProfile({
      id: 1,
      username: 'demo-user',
      firstName: 'Demo',
      lastName: 'User',
      email: 'demo@example.com',
      image: 'https://example.com/profile.png',
      password: 'never-store-this',
      bank: { cardNumber: 'sensitive' },
      ssn: 'sensitive',
      address: { address: 'not-needed' },
    });

    expect(profile).toEqual({
      id: '1',
      username: 'demo-user',
      firstName: 'Demo',
      lastName: 'User',
      email: 'demo@example.com',
      image: 'https://example.com/profile.png',
    });
    expect(profile).not.toHaveProperty('password');
    expect(profile).not.toHaveProperty('bank');
    expect(profile).not.toHaveProperty('ssn');
    expect(profile).not.toHaveProperty('address');
  });

  it('rejects incomplete profiles instead of returning unvalidated data', () => {
    expect(mapDummyJsonProfile({ id: 4, username: 'incomplete' })).toBeNull();
  });
});
