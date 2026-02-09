import apiClient from './client';

export const shiftsAPI = {
  create: (data: any) =>
    apiClient.post('/shifts', data),

  getNearby: (params: { latitude: number; longitude: number; radiusKm?: number }) =>
    apiClient.get('/shifts/nearby', { params }),

  getById: (id: string) =>
    apiClient.get(`/shifts/${id}`),

  getMyPosts: (status?: string) =>
    apiClient.get('/shifts/my-posts', { params: { status } }),

  getMyShifts: (status?: string) =>
    apiClient.get('/shifts/my-shifts', { params: { status } }),

  update: (id: string, data: any) =>
    apiClient.put(`/shifts/${id}`, data),

  cancel: (id: string) =>
    apiClient.delete(`/shifts/${id}`),

  offerToWorker: (shiftId: string, workerId: string) =>
    apiClient.post(`/shifts/${shiftId}/offer/${workerId}`),

  accept: (shiftId: string) =>
    apiClient.post(`/shifts/${shiftId}/accept`),

  decline: (shiftId: string) =>
    apiClient.post(`/shifts/${shiftId}/decline`),

  checkIn: (shiftId: string, location: { latitude: number; longitude: number }) =>
    apiClient.post(`/shifts/${shiftId}/check-in`, location),

  checkOut: (shiftId: string, location: { latitude: number; longitude: number }) =>
    apiClient.post(`/shifts/${shiftId}/check-out`, location),
};
