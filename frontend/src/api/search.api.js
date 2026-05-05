import axiosInstance from './axiosInstance';

const nearby = (params) =>
  axiosInstance.get('/v1/search/nearby', { params }).then((r) => r.data.data);

const importProspects = (placeIds) =>
  axiosInstance.post('/v1/search/import', { placeIds }).then((r) => r.data.data);

export const searchApi = { nearby, importProspects };
