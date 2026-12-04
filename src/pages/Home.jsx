import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="container">
      <h1>Find student housing near your campus</h1>
      <p>
        Browse rooms and houses near Daystar University. Landlords and agents
        post their units, and every listing is checked by an admin before
        students see it.
      </p>
      <p>
        <Link to="/listings" className="btn">
          Browse listings
        </Link>{' '}
        <Link to="/register" className="btn btn-grey">
          Create an account
        </Link>
      </p>
    </div>
  );
}