import { HistoryPage, ProfilePage } from './pages/RiderPages.jsx';
import Report from './pages/Report.jsx'
import AdminReports from './pages/admin/AdminReports.jsx'
import AdminStats from './pages/admin/AdminStats.jsx'
import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import Icon from './components/Icon.jsx';
import Navbar from './components/Navbar.jsx';
import AdminNavbar from './components/AdminNavbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LogoutButton from './components/LogoutButton.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import InstallButton from './components/InstallButton.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import { useAuth } from './context/useAuth.js';
import Stations from './pages/Stations.jsx';
import AdminStations from './pages/AdminStations.jsx';
import Bikes from './pages/Bikes.jsx';
import AdminBikes from './pages/admin/AdminBikes.jsx';
import Unlock from './pages/Unlock.jsx';
import Ride from './pages/Ride.jsx';
import './App.css';

function Placeholder({ title }) {
  return <h1>{title}</h1>;
}

function App() {
  const location = useLocation();
  const { user } = useAuth();

  const isAdminPage =
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/');

  const hideNavbar =
    ['/', '/login', '/register', '/verify-email'].includes(location.pathname) ||
    isAdminPage;

  return (
    <div className="app-layout">

      <header className="app-header">
        <span className="app-brand">
          <Icon name="bike" size={28} />
          Smart Bike Rental
        </span>
        {user && <LogoutButton />}
      </header>

      <OfflineBanner />
      <InstallButton />

      {isAdminPage && <AdminNavbar />}

      <main className="app-content">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public pages */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Rider pages: any logged-in user. Teammates replace the Placeholder here. */}
          <Route element={<ProtectedRoute />}>
            <Route path="/stations" element={<Stations />} />
            <Route path="/bikes" element={<Bikes />} />
            <Route path="/unlock/:bikeId" element={<Unlock />} />
            <Route path="/ride" element={<Ride />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/report" element={<Report />} />
          </Route>

          {/* Admin pages: the token role must be admin. */}
          <Route element={<ProtectedRoute role="admin" />}>
            <Route path="/admin" element={<Navigate to="/admin/stations" replace />} />
            <Route path="/admin/stations" element={<AdminStations />} />
            <Route path="/admin/bikes" element={<AdminBikes />} />
            <Route path="/admin/reports" element={<AdminReports />} />
            <Route path="/admin/stats" element={<AdminStats />} />
          </Route>

          <Route path="*" element={<Placeholder title="Page Not Found" />} />
        </Routes>
      </main>

      {!hideNavbar && <Navbar />}

    </div>
  );
}

export default App;