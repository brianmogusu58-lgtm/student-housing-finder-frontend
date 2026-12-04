import { useEffect, useState } from 'react';
import api from '../api';
import ListingCard from '../components/ListingCard';
import { ROOM_TYPES } from '../utils';

const EMPTY_FILTERS = {
  search: '',
  campus_id: '',
  room_type: '',
  min_price: '',
  max_price: '',
  max_distance: '',
};

export default function Listings() {
  const [campuses, setCampuses] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS); // what is typed in the form
  const [applied, setApplied] = useState(EMPTY_FILTERS); // what was last searched
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // The campus dropdown is filled once, when the page opens
  useEffect(() => {
    api
      .get('/campuses')
      .then((response) => setCampuses(response.data))
      .catch(() => {});
  }, []);

  // Load listings whenever the searched filters or the page number change
  useEffect(() => {
    let cancelled = false;

    // Send only the filters that have a value
    const params = { page };
    Object.entries(applied).forEach(([key, value]) => {
      if (value !== '') params[key] = value;
    });

    setLoading(true);
    setError('');

    api
      .get('/listings', { params })
      .then((response) => {
        if (!cancelled) setResult(response.data);
      })
      .catch(() => {
        if (!cancelled) setError('Could not load listings. Is the backend running?');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    // If the filters change before the reply arrives, ignore the old reply
    return () => {
      cancelled = true;
    };
  }, [applied, page]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setPage(1);
  };

  const goToPage = (newPage) => {
    setPage(newPage);
    window.scrollTo(0, 0);
  };

  const listings = result?.data ?? [];

  return (
    <div className="container">
      <h1>Find a place to live</h1>

      <form className="filters" onSubmit={handleSearch}>
        <div>
          <label htmlFor="search">Search</label>
          <input
            id="search"
            name="search"
            placeholder="Title or location"
            value={filters.search}
            onChange={handleChange}
          />
        </div>

        <div>
          <label htmlFor="campus_id">Campus</label>
          <select id="campus_id" name="campus_id" value={filters.campus_id} onChange={handleChange}>
            <option value="">All campuses</option>
            {campuses.map((campus) => (
              <option key={campus.id} value={campus.id}>
                {campus.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="room_type">Room type</label>
          <select id="room_type" name="room_type" value={filters.room_type} onChange={handleChange}>
            <option value="">Any type</option>
            {ROOM_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="min_price">Min price (KES)</label>
          <input id="min_price" name="min_price" type="number" min="0" value={filters.min_price} onChange={handleChange} />
        </div>

        <div>
          <label htmlFor="max_price">Max price (KES)</label>
          <input id="max_price" name="max_price" type="number" min="0" value={filters.max_price} onChange={handleChange} />
        </div>

        <div>
          <label htmlFor="max_distance">Max distance (km)</label>
          <input id="max_distance" name="max_distance" type="number" min="0" step="0.1" value={filters.max_distance} onChange={handleChange} />
        </div>

        <div className="filter-buttons">
          <button className="btn" type="submit">
            Search
          </button>
          <button className="btn btn-grey" type="button" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      {error && <div className="error-box">{error}</div>}

      {loading && <p className="muted">Loading listings...</p>}

      {!loading && !error && listings.length === 0 && (
        <p>No listings match your search. Try changing or resetting the filters.</p>
      )}

      <div className="grid">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>

      {result && result.last_page > 1 && (
        <div className="pagination">
          <button className="btn btn-grey" disabled={result.current_page <= 1} onClick={() => goToPage(result.current_page - 1)}>
            Previous
          </button>
          <span>
            Page {result.current_page} of {result.last_page}
          </span>
          <button
            className="btn btn-grey"
            disabled={result.current_page >= result.last_page}
            onClick={() => goToPage(result.current_page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}