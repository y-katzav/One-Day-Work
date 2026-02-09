import apiClient from './client';

export const authAPI = {
  register: (data: { email: string; phone: string; password: string; type: 'business' | 'worker' }) =>
    apiClient.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    apiClient.post('/auth/login', data),

  verifyPhone: (code: string) =>
    apiClient.post('/auth/verify-phone', { code }),

  refreshToken: () =>
    apiClient.post('/auth/refresh-token'),
};
