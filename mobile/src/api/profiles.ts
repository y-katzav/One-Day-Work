import apiClient from './client';

export const businessAPI = {
  createProfile: (data: any) => apiClient.post('/businesses/profile', data),
  getProfile: () => apiClient.get('/businesses/profile'),
  updateProfile: (data: any) => apiClient.put('/businesses/profile', data),
  getById: (id: string) => apiClient.get(`/businesses/${id}`),
};

export const workerAPI = {
  createProfile: (data: any) => apiClient.post('/workers/profile', data),
  getProfile: () => apiClient.get('/workers/profile'),
  updateProfile: (data: any) => apiClient.put('/workers/profile', data),
  addSkills: (skillIds: string[]) => apiClient.post('/workers/skills', { skillIds }),
  setAvailability: (slots: any[]) => apiClient.put('/workers/availability', { slots }),
  getSkills: (category?: string) => apiClient.get('/workers/skills', { params: { category } }),
};

export const matchingAPI = {
  findMatches: (shiftId: string, limit?: number) =>
    apiClient.get(`/matching/shifts/${shiftId}`, { params: { limit } }),
};

export const reviewsAPI = {
  create: (shiftMatchId: string, data: { rating: number; comment?: string }) =>
    apiClient.post(`/reviews/shift-match/${shiftMatchId}`, data),
  getForUser: (userId: string) => apiClient.get(`/reviews/user/${userId}`),
  getMine: () => apiClient.get('/reviews/me'),
};

export const paymentsAPI = {
  getEarnings: () => apiClient.get('/payments/earnings'),
  getByShiftMatch: (shiftMatchId: string) => apiClient.get(`/payments/shift-match/${shiftMatchId}`),
};

export const chatAPI = {
  getConversations: () => apiClient.get('/chat/conversations'),
  getMessages: (shiftMatchId: string) => apiClient.get(`/chat/${shiftMatchId}/messages`),
  sendMessage: (shiftMatchId: string, content: string) =>
    apiClient.post(`/chat/${shiftMatchId}/messages`, { content }),
};
