import { useAuth } from '../context/AuthContext';
import MyListings from './MyListings';

export default function Dashboard() {
  const { user } = useAuth();

  // Landlords and agents manage their listings here
  if (user.role === 'landlord' || user.role === 'agent') {
    return <MyListings />;
  }

  const messages = {
    student: 'You will be able to see your saved favourites here.',
    admin: 'You will be able to approve listings and manage users here.',
  };

  return (
    <div className="container">
      <h1>Welcome, {user.name}</h1>
      <p>
        You are logged in as a <strong>{user.role}</strong>.
      </p>
      <p className="muted">{messages[user.role]}</p>
    </div>
  );
}