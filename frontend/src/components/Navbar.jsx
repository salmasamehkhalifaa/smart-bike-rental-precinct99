import { NavLink } from 'react-router-dom';
import InstallButton from './InstallButton.jsx';

function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <NavLink to="/stations">Stations</NavLink>
      <NavLink to="/bikes">Bikes</NavLink>
      <NavLink to="/history">History</NavLink>
      <NavLink to="/profile">Profile</NavLink>
      <NavLink to="/report">Report</NavLink>
      <InstallButton />
    </nav>
  );
}

export default Navbar;