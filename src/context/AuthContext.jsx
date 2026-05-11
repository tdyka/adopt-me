import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('adoptme_token');
    if (!token) { setLoading(false); return; }
    api.get('/auth/me')
      .then(u => { setUser(u); return api.get('/favorites'); })
      .then(favs => setFavorites(favs))
      .catch(() => { localStorage.removeItem('adoptme_token'); })
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (token, userData) => {
    localStorage.setItem('adoptme_token', token);
    setUser(userData);
  };

  const register = async ({ name, email, password, phone, city, region, role }) => {
    try {
      const { token, user: u } = await api.post('/auth/register', { name, email, password, phone, city, region, role });
      saveSession(token, u);
      setFavorites([]);
      return { success: true };
    } catch (e) { return { error: e.message }; }
  };

  const login = async ({ email, password }) => {
    try {
      const { token, user: u } = await api.post('/auth/login', { email, password });
      saveSession(token, u);
      const favs = await api.get('/favorites');
      setFavorites(favs);
      return { success: true };
    } catch (e) { return { error: e.message }; }
  };

  const logout = () => {
    localStorage.removeItem('adoptme_token');
    setUser(null);
    setFavorites([]);
  };

  const updateProfile = async (updates) => {
    try {
      const updated = await api.patch('/auth/me', updates);
      setUser(updated);
      return { success: true };
    } catch (e) { return { error: e.message }; }
  };

  const deleteAccount = async () => {
    try {
      await api.delete('/auth/me');
      logout();
      return { success: true };
    } catch (e) { return { error: e.message }; }
  };

  const toggleFavorite = useCallback(async (animalId) => {
    if (!user) return false;
    try {
      const { action } = await api.post(`/favorites/${animalId}`);
      setFavorites(prev =>
        action === 'added' ? [...prev, animalId] : prev.filter(id => id !== animalId)
      );
      return true;
    } catch { return false; }
  }, [user]);

  const isFavorite = useCallback((animalId) => favorites.includes(animalId), [favorites]);
  const getUserFavorites = useCallback(() => favorites, [favorites]);

  const submitAdoptionRequest = async ({ animalId, shelterId, message, contactDate }) => {
    try {
      await api.post('/requests', { animalId, shelterId, message, contactDate });
      return { success: true };
    } catch (e) { return { error: e.message }; }
  };

  const getUserRequests = async () => {
    try { return await api.get('/requests'); }
    catch { return []; }
  };

  return (
    <AuthContext.Provider value={{
      user, loading, favorites,
      register, login, logout,
      updateProfile, deleteAccount,
      toggleFavorite, isFavorite, getUserFavorites,
      submitAdoptionRequest, getUserRequests,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
