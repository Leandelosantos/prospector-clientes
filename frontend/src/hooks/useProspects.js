import { useState, useCallback } from 'react';
import { prospectsApi } from '../api/prospects.api';

const useProspects = () => {
  const [prospects, setProspects] = useState([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProspects = useCallback(async (params) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await prospectsApi.getAll(params);
      setProspects(data.prospects ?? []);
      setTotal(data.total ?? 0);
    } catch (err) {
      setError(err.response?.data?.error ?? 'Error al cargar prospectos');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateProspect = useCallback(async (id, updates) => {
    const updated = await prospectsApi.update(id, updates);
    setProspects((prev) => prev.map((p) => (p.id === id ? updated.prospect : p)));
    return updated;
  }, []);

  return { prospects, total, isLoading, error, fetchProspects, updateProspect };
};

export default useProspects;
