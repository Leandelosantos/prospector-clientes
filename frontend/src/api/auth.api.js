import axiosInstance from './axiosInstance';

const login = async (email, password) => {
  const response = await axiosInstance.post('/v1/auth/login', { email, password });
  return response.data.data;
};

const refresh = async () => {
  const response = await axiosInstance.post('/v1/auth/refresh');
  return response.data.data;
};

const logout = async () => {
  await axiosInstance.post('/v1/auth/logout');
};

const me = async (token) => {
  const response = await axiosInstance.get('/v1/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data.user;
};

export const authApi = { login, refresh, logout, me };
