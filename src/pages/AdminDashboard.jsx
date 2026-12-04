import { useEffect, useState } from 'react';
import api from '../api';
import { getErrorMessages } from '../utils';
import AdminListings from './AdminListings';
import AdminUsers from './AdminUsers';
import '../admin.css';

// The numbers on the first tab
function Overview({ onReview }) {
  const [stats, setStats] = useState(null);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((response) => setStats(response.data))
      .catch((err) => setErrors(getErrorMessages(err)));
  }, []);

  if (errors.length > 0) {
    return (
      <div className="error-box">
        {errors.map((message) => (
          <p key={message}>{message}</p>
        ))}
      </div>
    );
  }

  if (!stats) {
    return <p className="muted">Loading...</p>;
  }

  return (
    <div>
      <h2 className="section-title">Listings</h2>
      <div className="stat-grid">
        <div className={stats.listings.pending > 0 ? 'stat-card highlight' : 'stat-card'}>
          <p className="number">{stats.listings.pending}</p>
          <p className="label">Waiting for approval</p>
          {stats.listings.pending > 0 && (
            <p>
              <button className="btn btn-small" onClick={onReview}>
                Review now
              </button>
            </p>
          )}
        </div>
        <div className="stat-card">
          <p className="number">{stats.listings.approved}</p>
          <p className="label">Approved</p>
        </div>
        <div className="stat-card">
          <p className="number">{stats.listings.rejected}</p>
          <p className="label">Rejected</p>
        </div>
      </div>

      <h2 className="section-title">Users</h2>
      <div className="stat-grid">
        <div className="stat-card">
          <p className="number">{stats.users.total}</p>
          <p className="label">Total users</p>
        </div>
        <div className="stat-card">
          <p className="number">{stats.users.students}</p>
          <p className="label">Students</p>
        </div>
        <div className="stat-card">
          <p className="number">{stats.users.landlords}</p>
          <p className="label">Landlords</p>
        </div>
        <div className="stat-card">
          <p className="number">{stats.users.agents}</p>
          <p className="label">Agents</p>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');

  return (
    <div className="container">
      <h1>Admin dashboard</h1>

      <div className="tabs">
        <button className={tab === 'overview' ? 'tab active' : 'tab'} onClick={() => setTab('overview')}>
          Overview
        </button>
        <button className={tab === 'listings' ? 'tab active' : 'tab'} onClick={() => setTab('listings')}>
          Listings
        </button>
        <button className={tab === 'users' ? 'tab active' : 'tab'} onClick={() => setTab('users')}>
          Users
        </button>
      </div>

      {tab === 'overview' && <Overview onReview={() => setTab('listings')} />}
      {tab === 'listings' && <AdminListings />}
      {tab === 'users' && <AdminUsers />}
    </div>
  );
}