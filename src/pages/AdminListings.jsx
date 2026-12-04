import { useEffect, useState } from 'react';
import api from '../api';
import StatusBadge from '../components/StatusBadge';
import { formatPrice, getErrorMessages, roomTypeLabel } from '../utils';

export default function AdminListings() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState('');

  // Load the listings whenever the status filter or the page changes
  useEffect(() => {
    let cancelled = false;

    const params = { page };
    if (status) params.status = status;

    setLoading(true);
    setErrors([]);

    api
      .get('/admin/listings', { params })
      .then((response) => {
        if (!cancelled) setResult(response.data);
      })
      .catch((err) => {
        if (!cancelled) setErrors(getErrorMessages(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, page]);

  const listings = result?.data ?? [];

  // After approving or rejecting, update the list on screen.
  // If we are viewing one status only, the listing no longer belongs here.
  const applyUpdate = (updated) => {
    let remaining;

    if (status && updated.status !== status) {
      remaining = listings.filter((item) => item.id !== updated.id);
    } else {
      remaining = listings.map((item) => (item.id === updated.id ? updated : item));
    }

    setResult({ ...result, data: remaining });

    // If that was the last listing on a later page, step back one page
    if (remaining.length === 0 && page > 1) {
      setPage(page - 1);
    }
  };

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
    setRejectingId(null);
    setNotice('');
  };

  const approve = async (listing) => {
    setBusyId(listing.id);
    setErrors([]);
    setNotice('');

    try {
      const response = await api.put(`/admin/listings/${listing.id}/approve`);
      applyUpdate(response.data);
      setNotice(`"${listing.title}" was approved. Students can see it now.`);
    } catch (err) {
      setErrors(getErrorMessages(err));
    } finally {
      setBusyId(null);
    }
  };

  const startReject = (listing) => {
    setRejectingId(listing.id);
    setReason('');
    setErrors([]);
    setNotice('');
  };

  const confirmReject = async (listing) => {
    if (reason.trim() === '') {
      setErrors(['Please write a reason so the landlord knows what to fix.']);
      return;
    }

    setBusyId(listing.id);
    setErrors([]);

    try {
      const response = await api.put(`/admin/listings/${listing.id}/reject`, {
        reason: reason.trim(),
      });
      applyUpdate(response.data);
      setRejectingId(null);
      setNotice(`"${listing.title}" was rejected. The landlord can see your reason.`);
    } catch (err) {
      setErrors(getErrorMessages(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <div className="admin-toolbar">
        <div>
          <label htmlFor="status">Show listings that are</label>
          <select id="status" value={status} onChange={handleStatusChange}>
            <option value="pending">Pending approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="">All</option>
          </select>
        </div>
      </div>

      {notice && <div className="notice">{notice}</div>}

      {errors.length > 0 && (
        <div className="error-box">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      {loading && <p className="muted">Loading listings...</p>}

      {!loading && listings.length === 0 && errors.length === 0 && (
        <p>No listings with this status.</p>
      )}

      {listings.map((listing) => (
        <div className="review-card" key={listing.id}>
          <h3>{listing.title}</h3>
          <p>
            <StatusBadge status={listing.status} />
            {!listing.is_available && <span className="badge badge-taken">Taken</span>}
          </p>

          <p className="price">{formatPrice(listing.price)} / month</p>
          <p>
            {roomTypeLabel(listing.room_type)} · {listing.rooms}{' '}
            {listing.rooms === 1 ? 'room' : 'rooms'} · {listing.location}
          </p>
          <p className="muted">
            {listing.distance_km !== null && `${Number(listing.distance_km)} km from `}
            {listing.campus?.name}
          </p>
          <p>{listing.description}</p>

          {listing.images?.length > 0 ? (
            <div className="admin-photos">
              {listing.images.map((image) => (
                <a key={image.id} href={image.url} target="_blank" rel="noreferrer">
                  <img src={image.url} alt={listing.title} />
                </a>
              ))}
            </div>
          ) : (
            <p className="muted">No photos were uploaded.</p>
          )}

          <div className="owner-box">
            <strong>Posted by:</strong> {listing.user?.name}
            <br />
            {listing.user?.email} · {listing.user?.phone}
            <br />
            <strong>Listing contact:</strong> {listing.contact_phone}
          </div>

          {listing.status === 'rejected' && listing.rejection_reason && (
            <p className="reject-reason">
              <strong>Rejected because:</strong> {listing.rejection_reason}
            </p>
          )}

          {rejectingId === listing.id ? (
            <div className="reject-form">
              <label htmlFor={`reason-${listing.id}`}>Reason for rejecting (the landlord will see this)</label>
              <textarea
                id={`reason-${listing.id}`}
                rows="3"
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="actions">
                <button
                  className="btn btn-small btn-danger"
                  disabled={busyId === listing.id}
                  onClick={() => confirmReject(listing)}
                >
                  Confirm rejection
                </button>
                <button className="btn btn-small btn-grey" onClick={() => setRejectingId(null)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="actions">
              {listing.status !== 'approved' && (
                <button
                  className="btn btn-small"
                  disabled={busyId === listing.id}
                  onClick={() => approve(listing)}
                >
                  Approve
                </button>
              )}
              {listing.status !== 'rejected' && (
                <button
                  className="btn btn-small btn-danger"
                  disabled={busyId === listing.id}
                  onClick={() => startReject(listing)}
                >
                  Reject
                </button>
              )}
            </div>
          )}
        </div>
      ))}

      {result && result.last_page > 1 && (
        <div className="pagination">
          <button className="btn btn-grey" disabled={result.current_page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {result.current_page} of {result.last_page}
          </span>
          <button
            className="btn btn-grey"
            disabled={result.current_page >= result.last_page}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}