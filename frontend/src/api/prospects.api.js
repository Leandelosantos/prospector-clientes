import axiosInstance from './axiosInstance';

const getAll = (params) =>
  axiosInstance.get('/v1/prospects', { params }).then((r) => r.data.data);

const getById = (id) =>
  axiosInstance.get(`/v1/prospects/${id}`).then((r) => r.data.data);

const create = (data) =>
  axiosInstance.post('/v1/prospects', data).then((r) => r.data.data);

const update = (id, data) =>
  axiosInstance.patch(`/v1/prospects/${id}`, data).then((r) => r.data.data);

const remove = (id) =>
  axiosInstance.delete(`/v1/prospects/${id}`).then((r) => r.data.data);

export const prospectsApi = { getAll, getById, create, update, remove };
