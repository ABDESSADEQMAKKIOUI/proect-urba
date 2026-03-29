import api from './api';
import type { CreateClientDto } from '../types';

export const getClients = () => api.get('/api/clients').then(r => r.data);
export const getClient = (id: number) => api.get(`/api/clients/${id}`).then(r => r.data);
export const createClient = (data: CreateClientDto) => api.post('/api/clients', data).then(r => r.data);
export const updateClient = (id: number, data: CreateClientDto) => api.put(`/api/clients/${id}`, data).then(r => r.data);
export const deleteClient = (id: number) => api.delete(`/api/clients/${id}`);
