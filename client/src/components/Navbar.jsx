import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <span className="logo-icon">&#9679;</span> Stray Dog Blog
      </Link>
      <ul className="navbar-links">
        <li><NavLink to="/dashboard">Dashboard</NavLink></li>
        <li><NavLink to="/adventures/create">Create Adventure</NavLink></li>
        <li><NavLink to="/adventures">Find Adventure</NavLink></li>
      </ul>
    </nav>
  );
}
