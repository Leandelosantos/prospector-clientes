import axiosInstance from './axiosInstance';

const get = (key) => axiosInstance.get(`/v1/settings/${key}`).then((r) => r.data.data);

const set = (key, value) =>
  axiosInstance.put(`/v1/settings/${key}`, { value }).then((r) => r.data.data);

export const settingsApi = { get, set };
