import api from './axios';

export const fetchMenu = async () => {
  const { data } = await api.get('/menu');
  return data;
};

export const fetchCategories = async () => {
  const { data } = await api.get('/categories');
  return data;
};

export const createMenuItem = async (payload) => {
  const { data } = await api.post('/admin/menu', payload);
  return data;
};

export const updateMenuItem = async (id, payload) => {
  const { data } = await api.put(`/admin/menu/${id}`, payload);
  return data;
};

export const deleteMenuItem = async (id) => {
  const { data } = await api.delete(`/admin/menu/${id}`);
  return data;
};
