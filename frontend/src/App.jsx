import {
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';

import Navbar from './components/Navbar.jsx';
import AdminNavbar from './components/AdminNavbar.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import AdminStations from './pages/AdminStations.jsx';
import Stations from './pages/Stations.jsx';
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
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Placeholder title="Login" />} />
          <Route path="/register" element={<Placeholder title="Register" />} />
          <Route path="/stations" element={<Stations />} />
          <Route path="/bikes" element={<Placeholder title="Bikes" />} />
          <Route path="/unlock/:bikeId" element={<Placeholder title="Unlock Bike" />} />
          <Route path="/ride" element={<Placeholder title="Active Ride" />} />
          <Route path="/history" element={<Placeholder title="History" />} />
          <Route path="/profile" element={<Placeholder title="Profile" />} />
          <Route path="/report" element={<Placeholder title="Report Damage" />} />
          <Route path="/admin" element={<Navigate to="/admin/stations" replace />} />

          <Route
            path="/admin/stations"
            element={
              <AdminRoute>
                <AdminStations />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/bikes"
            element={
              <AdminRoute>
                <Placeholder title="Admin Bikes" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <AdminRoute>
                <Placeholder title="Admin Reports" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/stats"
            element={
              <AdminRoute>
                <Placeholder title="Admin Statistics" />
              </AdminRoute>
            }
          />

          <Route path="*" element={<Placeholder title="Page Not Found" />} />
        </Routes>
      </main>

      {!hideNavbar && <Navbar />}

    </div>
  );
}

export default App;