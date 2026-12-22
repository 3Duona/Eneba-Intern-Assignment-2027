export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  data: {
    user: User;
    token: string;
  };
}

export interface UserResponse {
  data: User;
}

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string[]>;
  data?: unknown;
}
