import { useAuth } from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import MyListings from './MyListings';
import SavedListings from './SavedListings';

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

  // Students see the listings they saved
  return <SavedListings />;
}