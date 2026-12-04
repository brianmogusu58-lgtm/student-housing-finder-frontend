import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  const messages = {
    student: 'You will be able to browse listings and save your favourites here.',
    landlord: 'You will be able to post and manage your listings here.',
    agent: 'You will be able to post and manage your listings here.',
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