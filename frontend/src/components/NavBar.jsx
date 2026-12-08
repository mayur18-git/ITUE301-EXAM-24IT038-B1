import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <span className="navbar-brand">SwiftParcel</span>
      <div className="navbar-links">
        {token ? (
          <>
            <Link to="/book">Book</Link>
            <Link to="/my-parcels">My Parcels</Link>
            {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
            <span className="navbar-user">{typeof customer === 'string' ? customer : ''}</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/">Login</Link>
        )}
      </div>
    </nav>
  );
}
