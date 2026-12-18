import { NavLink } from 'react-router-dom';

function AdminNavbar() {
  return (
    <nav className="admin-navbar">
      <NavLink to="/admin/stations">Stations</NavLink>
      <NavLink to="/admin/bikes">Bikes</NavLink>
      <NavLink to="/admin/reports">Reports</NavLink>
      <NavLink to="/admin/stats">Statistics</NavLink>
    </nav>
  );
}

export default AdminNavbar;