import axiosInstance from './axiosInstance';

const getAll = () => axiosInstance.get('/v1/branches').then((r) => r.data.data);

const create = (data) => axiosInstance.post('/v1/branches', data).then((r) => r.data.data);

const update = (id, data) =>
  axiosInstance.patch(`/v1/branches/${id}`, data).then((r) => r.data.data);

const remove = (id) =>
  axiosInstance.delete(`/v1/branches/${id}`).then((r) => r.data.data);

export const branchesApi = { getAll, create, update, remove };
