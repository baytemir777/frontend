import { Link } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="logo">QuickShow</Link>
        <span className="brand-tag">cinema booking</span>
      </div>

      <ul className="nav-links">
        <li><Link to="/">Главная</Link></li>
        <li><Link to="/movies">Фильмы</Link></li>
        <li><Link to="/theaters">Кинотеатры</Link></li>
        <li><Link to="/releases">Премьеры</Link></li>
        {isAdmin ? <li><Link to="/admin">Админка</Link></li> : null}
      </ul>

      <div className="nav-account">
        {user ? (
          <>
            <span className="user-email">
              {user.email}
              {isAdmin ? ' • admin' : ''}
            </span>
            <button onClick={logout} className="btn-logout">Выйти</button>
          </>
        ) : (
          <Link to="/login" className="btn-login-link">Войти</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
