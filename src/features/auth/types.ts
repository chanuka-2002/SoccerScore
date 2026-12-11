export type AuthUser = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  image?: string | null;
};

export type LoginCredentials = {
  username: string;
  password: string;
};

export type RegistrationRequest = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};

export type AuthRequestHandle = { requestId: string };

export type RegistrationAcknowledgement = { created: true };

export type AuthTokenPair = {
  accessToken: string;
  refreshToken: string;
};
