import { useState, useCallback } from 'react';
import { searchApi } from '../api/search.api';

const useSearch = () => {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchNearby = useCallback(async (params) => {
    setIsLoading(true);
    setError(null);
    setResults([]);
    try {
      const data = await searchApi.nearby(params);
      setResults(data.results ?? []);
    } catch (err) {
      setError(err.response?.data?.error ?? 'Error al buscar negocios');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const importSelected = useCallback(async (placeIds) => {
    return searchApi.importProspects(placeIds);
  }, []);

  return { results, isLoading, error, searchNearby, importSelected };
};

export default useSearch;
