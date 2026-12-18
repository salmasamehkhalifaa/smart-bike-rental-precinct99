import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import Navbar from './components/Navbar.jsx';
import AdminNavbar from './components/AdminNavbar.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import './App.css';

function Placeholder({ title }) {
  return <h1>{title}</h1>;
}

function App() {
  const location = useLocation();

  const isAdminPage =
    location.pathname === '/admin' ||
    location.pathname.startsWith('/admin/');

  const hideNavbar =
    ['/', '/login', '/register'].includes(location.pathname) ||
    isAdminPage;

  return (
    <div className="app-layout">

      <header className="app-header">
        Smart Bike Rental
      </header>

      {isAdminPage && <AdminNavbar />}

      <main className="app-content">
        <OfflineBanner />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Placeholder title="Login" />} />
          <Route path="/register" element={<Placeholder title="Register" />} />
          <Route path="/stations" element={<Placeholder title="Stations" />} />
          <Route path="/bikes" element={<Placeholder title="Bikes" />} />
          <Route path="/unlock/:bikeId" element={<Placeholder title="Unlock Bike" />} />
          <Route path="/ride" element={<Placeholder title="Active Ride" />} />
          <Route path="/history" element={<Placeholder title="History" />} />
          <Route path="/profile" element={<Placeholder title="Profile" />} />
          <Route path="/report" element={<Placeholder title="Report Damage" />} />
          <Route path="/admin" element={<Navigate to="/admin/stations" replace />} />

          <Route path="/admin/stations" element={<Placeholder title="Admin Stations" />} />
          <Route path="/admin/bikes" element={<Placeholder title="Admin Bikes" />} />
          <Route path="/admin/reports" element={<Placeholder title="Admin Reports" />} />
          <Route path="/admin/stats" element={<Placeholder title="Admin Statistics" />} />

          <Route path="*" element={<Placeholder title="Page Not Found" />} />
        </Routes>
      </main>

      {!hideNavbar && <Navbar />}

    </div>
  );
}

export default App;