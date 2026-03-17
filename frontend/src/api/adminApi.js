import api from './axios';

export const fetchAdminReports = async () => {
  const { data } = await api.get('/admin/reports');
  return data;
};

export const fetchAdminUsers = async () => {
  const { data } = await api.get('/admin/users');
  return data;
};

export const createAdminUser = async (payload) => {
  const { data } = await api.post('/admin/users', payload);
  return data;
};
