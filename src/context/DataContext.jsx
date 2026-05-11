import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
  const [animals, setAnimals] = useState([]);
  const [shelters, setShelters] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [a, s] = await Promise.all([api.get('/animals'), api.get('/shelters')]);
      setAnimals(a);
      setShelters(s);
    } catch (e) {
      console.error('Failed to load data:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const getShelterById = useCallback((id) => shelters.find(s => s.id === id), [shelters]);
  const getAnimalById = useCallback((id) => animals.find(a => a.id === id), [animals]);

  return (
    <DataContext.Provider value={{ animals, shelters, loading, refresh: fetchAll, getShelterById, getAnimalById }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be inside DataProvider');
  return ctx;
};
