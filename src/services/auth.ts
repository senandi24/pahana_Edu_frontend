// services/auth.ts - SIMPLIFIED VERSION
import apiCall from '@/utils/api';
import type { RegisterData, LoginData, User } from '@/types/types';

export async function register(data: RegisterData): Promise<string> {
  return await apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function login(data: LoginData): Promise<string> {
  return await apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function logout(): Promise<string> {
  return await apiCall('/auth/logout', {
    method: 'POST',
  });
}

export async function getProfile(): Promise<User> {
  return await apiCall('/auth/profile');
}