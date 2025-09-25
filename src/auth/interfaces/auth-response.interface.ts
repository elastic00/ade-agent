export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export interface AuthConfig {
  authUrl: string;
  username: string;
  password: string;
  clientId?: string;
  clientSecret?: string;
}
