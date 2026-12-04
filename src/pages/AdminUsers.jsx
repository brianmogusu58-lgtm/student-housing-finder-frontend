import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { getErrorMessages } from '../utils';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const params = { page };
    if (role) params.role = role;

    setLoading(true);
    setErrors([]);

    api
      .get('/admin/users', { params })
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
  }, [role, page]);

  const users = result?.data ?? [];

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setPage(1);
    setNotice('');
  };

  const handleDelete = async (person) => {
    const sure = window.confirm(
      `Delete ${person.name} (${person.email})? Their listings and photos will be deleted too, and this cannot be undone.`
    );
    if (!sure) return;

    setBusyId(person.id);
    setErrors([]);
    setNotice('');

    try {
      await api.delete(`/admin/users/${person.id}`);

      const remaining = users.filter((item) => item.id !== person.id);
      setResult({ ...result, data: remaining });
      setNotice(`${person.name} was deleted.`);

      if (remaining.length === 0 && page > 1) {
        setPage(page - 1);
      }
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
          <label htmlFor="role">Show</label>
          <select id="role" value={role} onChange={handleRoleChange}>
            <option value="">All users</option>
            <option value="student">Students</option>
            <option value="landlord">Landlords</option>
            <option value="agent">Agents</option>
            <option value="admin">Admins</option>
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

      {loading && <p className="muted">Loading users...</p>}

      {!loading && users.length === 0 && errors.length === 0 && <p>No users found.</p>}

      {users.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Listings</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((person) => (
                <tr key={person.id}>
                  <td>{person.name}</td>
                  <td>{person.email}</td>
                  <td>{person.phone}</td>
                  <td>{person.role}</td>
                  <td>{person.listings_count}</td>
                  <td>{new Date(person.created_at).toLocaleDateString('en-KE')}</td>
                  <td>
                    {person.role !== 'admin' && person.id !== me.id && (
                      <button
                        className="btn btn-small btn-danger"
                        disabled={busyId === person.id}
                        onClick={() => handleDelete(person)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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