import { describe, expect, it } from '@jest/globals';

import {
  consumeAuthRequest,
  discardAuthRequest,
  stageLoginRequest,
  stageRegistrationRequest,
} from '../../src/features/auth/services/pendingAuthRequests';

describe('short-lived authentication request handles', () => {
  it('keeps login credentials outside the Redux-facing request handle and consumes them once', () => {
    const requestId = stageLoginRequest({ username: 'demo-user', password: 'sensitive-password' });

    expect(requestId).not.toContain('sensitive-password');
    expect(consumeAuthRequest(requestId, 'login')).toEqual({
      kind: 'login',
      body: { username: 'demo-user', password: 'sensitive-password' },
    });
    expect(consumeAuthRequest(requestId, 'login')).toBeUndefined();
  });

  it('discards canceled requests and prevents a request-kind mismatch from being consumed', () => {
    const registrationId = stageRegistrationRequest({
      firstName: 'Alex',
      lastName: 'Forward',
      username: 'alex',
      email: 'alex@example.com',
      password: 'sensitive-password',
    });
    expect(consumeAuthRequest(registrationId, 'login')).toBeUndefined();

    const canceledId = stageLoginRequest({ username: 'demo-user', password: 'sensitive-password' });
    discardAuthRequest(canceledId);
    expect(consumeAuthRequest(canceledId, 'login')).toBeUndefined();
  });
});
