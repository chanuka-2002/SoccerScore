import type { LoginCredentials, RegistrationRequest } from '../types';

type PendingAuthRequest =
  { kind: 'login'; body: LoginCredentials } | { kind: 'registration'; body: RegistrationRequest };

const requests = new Map<string, PendingAuthRequest>();
let nextRequestNumber = 0;

function stage(request: PendingAuthRequest): string {
  nextRequestNumber += 1;
  const requestId = `auth-request-${nextRequestNumber}`;
  requests.set(requestId, request);
  return requestId;
}

export function stageLoginRequest(body: LoginCredentials): string {
  return stage({ kind: 'login', body });
}

export function stageRegistrationRequest(body: RegistrationRequest): string {
  return stage({ kind: 'registration', body });
}

export function consumeAuthRequest(
  requestId: string,
  expectedKind: PendingAuthRequest['kind'],
): PendingAuthRequest | undefined {
  const request = requests.get(requestId);
  requests.delete(requestId);
  return request?.kind === expectedKind ? request : undefined;
}

export function discardAuthRequest(requestId: string): void {
  requests.delete(requestId);
}
