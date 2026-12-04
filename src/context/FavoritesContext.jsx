import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from './AuthContext';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]); // the student's saved listings
  const [loading, setLoading] = useState(false);

  const isStudent = user?.role === 'student';

  // Load the saved listings when a student logs in. Clear them when anyone else is logged in.
  useEffect(() => {
    if (!isStudent) {
      setFavorites([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    api
      .get('/favorites')
      .then((response) => {
        if (!cancelled) setFavorites(response.data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isStudent, user?.id]);

  const isFavorite = (listingId) => favorites.some((item) => item.id === listingId);

  // Save the listing if it is not saved yet, remove it if it is
  const toggleFavorite = async (listing) => {
    if (isFavorite(listing.id)) {
      await api.delete(`/favorites/${listing.id}`);
      setFavorites((current) => current.filter((item) => item.id !== listing.id));
    } else {
      await api.post(`/favorites/${listing.id}`);
      setFavorites((current) => [listing, ...current]);
    }
  };

  return (
    <FavoritesContext.Provider value={{ favorites, loading, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  return useContext(FavoritesContext);
}