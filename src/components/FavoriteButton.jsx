import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

export default function FavoriteButton({ listing, className = '' }) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  // Landlords, agents and the admin cannot save listings
  if (user && user.role !== 'student') {
    return null;
  }

  const saved = user ? isFavorite(listing.id) : false;

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Visitors who are not logged in go to the login page
    if (!user) {
      navigate('/login');
      return;
    }

    setBusy(true);
    try {
      await toggleFavorite(listing);
    } catch {
      window.alert('Could not update your saved listings. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={`fav-btn ${saved ? 'saved' : ''} ${className}`}
      onClick={handleClick}
      disabled={busy}
      aria-label={saved ? 'Remove from saved listings' : 'Save this listing'}
      title={saved ? 'Remove from saved listings' : 'Save this listing'}
    >
      {saved ? '♥' : '♡'}
    </button>
  );
}