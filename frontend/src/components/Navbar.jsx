import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';

const LINKS = [
  { to: '/stations', label: 'Stations', icon: 'station' },
  { to: '/bikes', label: 'Bikes', icon: 'bike' },
  { to: '/ride', label: 'Ride', icon: 'ride' },
  { to: '/history', label: 'History', icon: 'history' },
  { to: '/profile', label: 'Profile', icon: 'profile' },
  { to: '/report', label: 'Report', icon: 'report' },
];

function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      {LINKS.map(({ to, label, icon }) => (
        <NavLink key={to} to={to}>
          <span className="navbar-icon"><Icon name={icon} /></span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default Navbar;
