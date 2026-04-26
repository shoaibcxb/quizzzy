import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="container nav">
        <Link className="brand" to="/">
          Quizzy
        </Link>
        <nav className="nav-links">
          {isAuthenticated && (
            <>
              <NavLink to="/">Quizzes</NavLink>
              <NavLink to="/create-quiz">Create Quiz</NavLink>
              <NavLink to="/dashboard">Dashboard</NavLink>
            </>
          )}
        </nav>
        <div className="nav-actions">
          <button className="button secondary" onClick={toggleTheme} type="button">
            {theme === "dark" ? "Light" : "Dark"} Mode
          </button>
          {isAuthenticated ? (
            <>
              <span className="user-meta">{user?.user_metadata?.full_name || user?.email}</span>
              <button className="button" onClick={handleLogout} type="button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
