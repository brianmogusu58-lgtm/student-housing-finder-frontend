import { Link } from 'react-router-dom';
import ListingCard from '../components/ListingCard';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';

export default function SavedListings() {
  const { user } = useAuth();
  const { favorites, loading } = useFavorites();

  return (
    <div className="container">
      <h1>Welcome, {user.name}</h1>
      <h2>My saved listings</h2>

      {loading && <p className="muted">Loading your saved listings...</p>}

      {!loading && favorites.length === 0 && (
        <p>
          You have not saved any listings yet. <Link to="/listings">Browse listings</Link> and
          tap the heart on the ones you like.
        </p>
      )}

      <div className="grid">
        {favorites.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>
    </div>
  );
}