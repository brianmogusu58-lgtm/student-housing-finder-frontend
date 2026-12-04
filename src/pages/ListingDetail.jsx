import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api';
import FavoriteButton from '../components/FavoriteButton';
import { formatPrice, roomTypeLabel } from '../utils';

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setSelected(0);

    api
      .get(`/listings/${id}`)
      .then((response) => setListing(response.data))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <p className="container">Loading...</p>;
  }

  if (notFound || !listing) {
    return (
      <div className="container">
        <p>This listing was not found. It may have been removed.</p>
        <Link to="/listings">Back to listings</Link>
      </div>
    );
  }

  const images = listing.images ?? [];

  return (
    <div className="container">
      <Link to="/listings">&larr; Back to listings</Link>

      <div className="detail">
        <div>
          {images.length > 0 ? (
            <>
              <img src={images[selected].url} alt={listing.title} className="detail-main" />
              {images.length > 1 && (
                <div className="thumbs">
                  {images.map((image, index) => (
                    <img
                      key={image.id}
                      src={image.url}
                      alt={`Photo ${index + 1}`}
                      className={index === selected ? 'thumb active' : 'thumb'}
                      onClick={() => setSelected(index)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="detail-main placeholder">No photos</div>
          )}
        </div>

        <div>
          <div className="title-row">
            <h1>{listing.title}</h1>
            <FavoriteButton listing={listing} />
          </div>
          <p className="price big">{formatPrice(listing.price)} / month</p>

          <p>
            <strong>{roomTypeLabel(listing.room_type)}</strong> · {listing.rooms}{' '}
            {listing.rooms === 1 ? 'room' : 'rooms'}
          </p>
          <p>{listing.location}</p>
          {listing.distance_km !== null && (
            <p className="muted">
              {Number(listing.distance_km)} km from {listing.campus?.name}
            </p>
          )}

          <h3>Description</h3>
          <p>{listing.description}</p>

          <h3>Contact</h3>
          <p>
            Posted by {listing.user?.name}
            <br />
            <a href={`tel:${listing.contact_phone}`}>{listing.contact_phone}</a>
          </p>
        </div>
      </div>
    </div>
  );
}