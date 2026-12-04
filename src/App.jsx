import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import ListingDetail from './pages/ListingDetail';
import ListingForm from './pages/ListingForm';
import Listings from './pages/Listings';
import Login from './pages/Login';
import Register from './pages/Register';
import './dashboard.css';

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/listings/new"
          element={
            <ProtectedRoute roles={['landlord', 'agent']}>
              <ListingForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/listings/:id/edit"
          element={
            <ProtectedRoute roles={['landlord', 'agent']}>
              <ListingForm />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;