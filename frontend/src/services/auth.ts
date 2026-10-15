import { api, unwrap } from "./api";
import type { ApiResponse, User } from "@/types";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  data: User;
  token: string;
  message?: string;
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>("/auth/register", payload),
  login: (payload: LoginPayload) =>
    api.post<AuthResponse>("/auth/login", payload),
  logout: () => api.post<{ message: string }>("/auth/logout"),
  me: () => unwrap(api.get<ApiResponse<User>>("/auth/me")),
};
