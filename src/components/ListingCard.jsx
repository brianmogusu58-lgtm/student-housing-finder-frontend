import { Link } from 'react-router-dom';
import { formatPrice, roomTypeLabel } from '../utils';
import FavoriteButton from './FavoriteButton';

export default function ListingCard({ listing }) {
  const photo = listing.images?.[0]?.url;

  return (
    <div className="listing-card">
      <Link to={`/listings/${listing.id}`} className="listing-link">
        {photo ? (
          <img src={photo} alt={listing.title} className="listing-img" />
        ) : (
          <div className="listing-img placeholder">No photo</div>
        )}

        <div className="listing-body">
          <p className="price">{formatPrice(listing.price)} / month</p>
          <h3>{listing.title}</h3>
          <p className="muted">
            {roomTypeLabel(listing.room_type)} · {listing.location}
          </p>
          {listing.distance_km !== null && (
            <p className="muted">
              {Number(listing.distance_km)} km from {listing.campus?.name}
            </p>
          )}
          {listing.is_available === false && <span className="badge badge-taken">Taken</span>}
        </div>
      </Link>

      <FavoriteButton listing={listing} className="fav-on-card" />
    </div>
  );
}