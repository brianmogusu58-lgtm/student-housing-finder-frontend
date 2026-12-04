import { useEffect, useState } from 'react';
import api from './api';

function App() {
  const [campuses, setCampuses] = useState([]);
  const [error, setError] = useState('');

  // Runs once when the page loads: ask the backend for the campus list
  useEffect(() => {
    api
      .get('/campuses')
      .then((response) => setCampuses(response.data))
      .catch(() =>
        setError('Could not reach the backend. Is "php artisan serve" running?')
      );
  }, []);

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: '0 16px' }}>
      <h1>Student Housing Finder</h1>
      <h2>Connection test</h2>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {campuses.length > 0 && <p style={{ color: 'green' }}>Connected to the backend.</p>}

      <ul>
        {campuses.map((campus) => (
          <li key={campus.id}>
            {campus.name} ({campus.area})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;