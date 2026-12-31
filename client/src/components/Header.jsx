import { useAuth } from '../context/AuthContext';

function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="container header-inner">
        <div className="logo">
          <span className="logo-mark">✓</span> Todo
        </div>
        <div className="header-right">
          <span className="hello">Hi, {user.name.split(' ')[0]}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
