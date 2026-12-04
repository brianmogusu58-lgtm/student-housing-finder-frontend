import { useAuth } from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import MyListings from './MyListings';

export default function Dashboard() {
  const { user } = useAuth();

  // Landlords and agents manage their listings here
  if (user.role === 'landlord' || user.role === 'agent') {
    return <MyListings />;
  }

  // The admin reviews listings and manages users here
  if (user.role === 'admin') {
    return <AdminDashboard />;
  }

  return (
    <div className="container">
      <h1>Welcome, {user.name}</h1>
      <p>
        You are logged in as a <strong>{user.role}</strong>.
      </p>
      <p className="muted">You will be able to see your saved favourites here.</p>
    </div>
  );
}