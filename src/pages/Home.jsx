import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="container">
      <h1>Find student housing near your campus</h1>
      <p>
        Browse verified rooms and houses near Daystar University. Landlords and
        agents can post their units, and every listing is checked by an admin
        before students see it.
      </p>
      <p>
        <Link to="/register" className="btn">
          Get started
        </Link>
      </p>
      <p className="muted">The listings page arrives in the next steps.</p>
    </div>
  );
}