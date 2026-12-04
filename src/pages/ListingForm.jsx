import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import { ROOM_TYPES, getErrorMessages } from '../utils';

const MAX_PHOTOS = 6;
const MAX_SIZE_MB = 2;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const EMPTY_FORM = {
  campus_id: '',
  title: '',
  description: '',
  room_type: 'bedsitter',
  rooms: 1,
  price: '',
  location: '',
  distance_km: '',
  contact_phone: '',
};

export default function ListingForm() {
  const { id } = useParams(); // only present on the edit page
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [campuses, setCampuses] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fill the campus dropdown
  useEffect(() => {
    api
      .get('/campuses')
      .then((response) => {
        setCampuses(response.data);
        // With only one campus, choose it automatically for a new listing
        if (!isEdit && response.data.length === 1) {
          setForm((current) => ({ ...current, campus_id: response.data[0].id }));
        }
      })
      .catch(() => setErrors(['Could not load the campuses. Is the backend running?']));
  }, [isEdit]);

  // When editing, load the listing. We read it from /my-listings because
  // the public address hides listings that are not approved yet.
  useEffect(() => {
    if (!isEdit) return;

    api
      .get('/my-listings')
      .then((response) => {
        const found = response.data.find((item) => String(item.id) === id);

        if (!found) {
          setNotFound(true);
          return;
        }

        setForm({
          campus_id: found.campus_id,
          title: found.title,
          description: found.description,
          room_type: found.room_type,
          rooms: found.rooms,
          price: found.price,
          location: found.location,
          distance_km: found.distance_km ?? '',
          contact_phone: found.contact_phone,
        });
      })
      .catch((err) => setErrors(getErrorMessages(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Check the chosen photos before uploading, so mistakes show up straight away
  const handlePhotos = (e) => {
    const files = Array.from(e.target.files);
    const problems = [];

    if (files.length > MAX_PHOTOS) {
      problems.push(`You can upload at most ${MAX_PHOTOS} photos.`);
    }

    files.forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        problems.push(`${file.name} must be a JPG, PNG or WEBP image.`);
      } else if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        problems.push(`${file.name} is larger than ${MAX_SIZE_MB} MB.`);
      }
    });

    if (problems.length > 0) {
      setErrors(problems);
      setPhotos([]);
      e.target.value = ''; // clear the file picker
      return;
    }

    setErrors([]);
    setPhotos(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setSubmitting(true);

    try {
      if (isEdit) {
        const payload = { ...form };
        if (payload.distance_km === '') payload.distance_km = null;

        await api.put(`/listings/${id}`, payload);
        navigate('/dashboard', {
          state: {
            notice:
              'Listing updated. The admin must approve the changes before students see it again.',
          },
        });
      } else {
        // Photos need a multipart form, not plain JSON
        const data = new FormData();
        Object.entries(form).forEach(([key, value]) => {
          if (value !== '') data.append(key, value);
        });
        photos.forEach((file) => data.append('images[]', file));

        await api.post('/listings', data);
        navigate('/dashboard', {
          state: {
            notice: 'Listing submitted. Students will see it after the admin approves it.',
          },
        });
      }
    } catch (err) {
      setErrors(getErrorMessages(err));
      window.scrollTo(0, 0);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="container">Loading...</p>;
  }

  if (notFound) {
    return (
      <div className="container">
        <p>This listing was not found.</p>
        <Link to="/dashboard">Back to my listings</Link>
      </div>
    );
  }

  return (
    <div className="card form-card">
      <h1>{isEdit ? 'Edit listing' : 'Post a new listing'}</h1>

      {isEdit && (
        <p className="muted">
          After you save, the admin will check the listing again before students can see it.
          Photos cannot be changed here. To change them, delete the listing and post it again.
        </p>
      )}

      {errors.length > 0 && (
        <div className="error-box">
          {errors.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" value={form.title} onChange={handleChange} maxLength={150} required />

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows="5" value={form.description} onChange={handleChange} required />

        <div className="form-row">
          <div>
            <label htmlFor="campus_id">Nearest campus</label>
            <select id="campus_id" name="campus_id" value={form.campus_id} onChange={handleChange} required>
              <option value="">Choose a campus</option>
              {campuses.map((campus) => (
                <option key={campus.id} value={campus.id}>
                  {campus.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="room_type">Room type</label>
            <select id="room_type" name="room_type" value={form.room_type} onChange={handleChange} required>
              {ROOM_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div>
            <label htmlFor="rooms">Number of rooms</label>
            <input id="rooms" name="rooms" type="number" min="1" max="20" value={form.rooms} onChange={handleChange} required />
          </div>

          <div>
            <label htmlFor="price">Rent per month (KES)</label>
            <input id="price" name="price" type="number" min="0" value={form.price} onChange={handleChange} required />
          </div>
        </div>

        <label htmlFor="location">Location</label>
        <input id="location" name="location" value={form.location} onChange={handleChange} required />

        <div className="form-row">
          <div>
            <label htmlFor="distance_km">Distance from campus (km, optional)</label>
            <input id="distance_km" name="distance_km" type="number" min="0" max="99" step="0.1" value={form.distance_km} onChange={handleChange} />
          </div>

          <div>
            <label htmlFor="contact_phone">Contact phone</label>
            <input id="contact_phone" name="contact_phone" value={form.contact_phone} onChange={handleChange} required />
          </div>
        </div>

        {!isEdit && (
          <>
            <label htmlFor="photos">
              Photos (up to {MAX_PHOTOS}, {MAX_SIZE_MB} MB each, JPG, PNG or WEBP)
            </label>
            <input id="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handlePhotos} />

            {photos.length > 0 && (
              <ul className="file-list">
                {photos.map((file) => (
                  <li key={file.name}>
                    {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        <div className="form-actions">
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Submit listing'}
          </button>
          <Link to="/dashboard" className="btn btn-grey">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}