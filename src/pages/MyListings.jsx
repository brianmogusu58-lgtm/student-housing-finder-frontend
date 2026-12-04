import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api';
import StatusBadge from '../components/StatusBadge';
import { formatPrice, getErrorMessages, roomTypeLabel } from '../utils';

export default function MyListings() {
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice ?? '');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [busyId, setBusyId] = useState(null); // the listing being changed right now

  // Load this user's listings (all statuses) when the page opens
  useEffect(() => {
    api
      .get('/my-listings')
      .then((response) => setListings(response.data))
      .catch((err) => setErrors(getErrorMessages(err)))
      .finally(() => setLoading(false));
  }, []);

  // Switch a listing between "available" and "taken"
  const toggleAvailable = async (listing) => {
    setBusyId(listing.id);
    setErrors([]);

    try {
      const response = await api.put(`/listings/${listing.id}`, {
        is_available: !listing.is_available,
      });
      setListings((current) =>
        current.map((item) => (item.id === listing.id ? response.data : item))
      );
    } catch (err) {
      setErrors(getErrorMessages(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (listing) => {
    const sure = window.confirm(
      `Delete "${listing.title}"? Its photos will be removed too, and this cannot be undone.`
    );
    if (!sure) return;

    setBusyId(listing.id);
    setErrors([]);

    try {
      await api.delete(`/listings/${listing.id}`);
      setListings((current) => current.filter((item) => item.id !== listing.id));
      setNotice('Listing deleted.');
    } catch (err) {
      setErrors(getErrorMessages(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>My listings</h1>
        <Link to="/dashboard/listings/new" className="btn">
          + Post a new listing
        </Link>
      </div>

      {notice && <div className="notice">{notice}</div>}

      {errors.length > 0 && (
        <div className="error-box">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      {loading && <p className="muted">Loading your listings...</p>}

      {!loading && listings.length === 0 && errors.length === 0 && (
        <p>You have not posted any listings yet. Click "Post a new listing" to start.</p>
      )}

      {listings.map((listing) => {
        const photo = listing.images?.[0]?.url;

        return (
          <div className="my-listing" key={listing.id}>
            {photo ? (
              <img src={photo} alt={listing.title} className="my-listing-img" />
            ) : (
              <div className="my-listing-img placeholder">No photo</div>
            )}

            <div className="my-listing-body">
              <h3>{listing.title}</h3>
              <p>
                <StatusBadge status={listing.status} />
                {!listing.is_available && <span className="badge badge-taken">Taken</span>}
              </p>
              <p className="price">{formatPrice(listing.price)} / month</p>
              <p className="muted">
                {roomTypeLabel(listing.room_type)} · {listing.location}
              </p>

              {listing.status === 'pending' && (
                <p className="muted">Waiting for the admin to approve this listing.</p>
              )}

              {listing.status === 'rejected' && listing.rejection_reason && (
                <p className="reject-reason">
                  <strong>Reason:</strong> {listing.rejection_reason}
                </p>
              )}

              <div className="actions">
                {listing.status === 'approved' && (
                  <Link to={`/listings/${listing.id}`} className="btn btn-small btn-grey">
                    View
                  </Link>
                )}
                <Link to={`/dashboard/listings/${listing.id}/edit`} className="btn btn-small">
                  Edit
                </Link>
                <button
                  className="btn btn-small btn-grey"
                  disabled={busyId === listing.id}
                  onClick={() => toggleAvailable(listing)}
                >
                  {listing.is_available ? 'Mark as taken' : 'Mark as available'}
                </button>
                <button
                  className="btn btn-small btn-danger"
                  disabled={busyId === listing.id}
                  onClick={() => handleDelete(listing)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}