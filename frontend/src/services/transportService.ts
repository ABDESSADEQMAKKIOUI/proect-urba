import api from './api';
import type { TransportQuote } from '../types';

export const getQuote = (originCountry: string, destinationCountry: string, weightKg: number) =>
  api.get('/api/transport/quote', { params: { originCountry, destinationCountry, weightKg } }).then(r => r.data as TransportQuote[]);

export const getCarriers = () => api.get('/api/transport/carriers').then(r => r.data);
