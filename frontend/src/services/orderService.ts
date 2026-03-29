import api from './api';
import type { CreateOrderDto } from '../types';

export const getOrders = () => api.get('/api/orders').then(r => r.data);
export const getOrder = (id: number) => api.get(`/api/orders/${id}`).then(r => r.data);
export const createOrder = (data: CreateOrderDto) => api.post('/api/orders', data).then(r => r.data);
export const updateOrderStatus = (id: number, status: string, trackingNumber?: string, carrier?: string) =>
  api.put(`/api/orders/${id}/status`, { status, trackingNumber, carrier }).then(r => r.data);
export const deleteOrder = (id: number) => api.delete(`/api/orders/${id}`);
