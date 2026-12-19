import { NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <NavLink to="/stations">Stations</NavLink>
      <NavLink to="/bikes">Bikes</NavLink>
      <NavLink to="/ride">Ride</NavLink>
      <NavLink to="/history">History</NavLink>
      <NavLink to="/profile">Profile</NavLink>
      <NavLink to="/report">Report</NavLink>
    </nav>
  );
}

export default Navbar;