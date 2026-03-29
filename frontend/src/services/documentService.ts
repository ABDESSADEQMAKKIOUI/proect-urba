import api from './api';

export const generateInvoice = (orderId: number) =>
  api.post(`/api/documents/invoice/${orderId}`).then(r => r.data);

export const generateProforma = (orderId: number) =>
  api.post(`/api/documents/proforma/${orderId}`).then(r => r.data);

export const generateCustoms = (orderId: number) =>
  api.post(`/api/documents/customs/${orderId}`).then(r => r.data);

export const generatePackingList = (orderId: number) =>
  api.post(`/api/documents/packinglist/${orderId}`).then(r => r.data);

export const generateBundle = (orderId: number) =>
  api.post(`/api/documents/bundle/${orderId}`, {}, { responseType: 'blob' }).then(r => r.data);

export const getOrderDocuments = (orderId: number) =>
  api.get(`/api/documents/order/${orderId}`).then(r => r.data);

export const downloadDocument = (docId: number) =>
  api.get(`/api/documents/${docId}/download`, { responseType: 'blob' }).then(r => r.data);
