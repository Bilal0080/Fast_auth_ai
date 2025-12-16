export interface User {
  id: string;
  name: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
  createdAt: string;
  isVerified?: boolean;
  verificationToken?: string;
  provider?: 'email' | 'github' | 'google';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export enum AuthErrorType {
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  USER_EXISTS = 'USER_EXISTS',
  NETWORK_ERROR = 'NETWORK_ERROR',
  EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED',
  INVALID_TOKEN = 'INVALID_TOKEN',
  UNKNOWN = 'UNKNOWN'
}

export interface AuthResponse {
  user?: User;
  token?: string;
  error?: AuthErrorType;
}

export interface BioGenerationResult {
  bio: string;
  keywords: string[];
}