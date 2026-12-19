import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';

const LINKS = [
  { to: '/admin/stations', label: 'Stations', icon: 'station' },
  { to: '/admin/bikes', label: 'Bikes', icon: 'bike' },
  { to: '/admin/reports', label: 'Reports', icon: 'report' },
  { to: '/admin/stats', label: 'Statistics', icon: 'chart' },
];

function AdminNavbar() {
  return (
    <nav className="admin-navbar" aria-label="Admin navigation">
      {LINKS.map(({ to, label, icon }) => (
        <NavLink key={to} to={to}>
          <Icon name={icon} size={20} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default AdminNavbar;
