import api from './api';
import type { RegisterUserDto } from '../types';

export const login = (email: string, password: string) =>
  api.post('/api/auth/login', { email, password }).then(r => r.data);

export const getCurrentUser = () =>
  api.get('/api/auth/me').then(r => r.data);

export const registerUser = (data: RegisterUserDto) =>
  api.post('/api/auth/register', data).then(r => r.data);
