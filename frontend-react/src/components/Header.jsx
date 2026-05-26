import { Link, NavLink, useNavigate } from 'react-router-dom';

export default function Header() {
    const navigate = useNavigate();
    const isAuthenticated = !!localStorage.getItem('user');

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <header className="site-header">
            <div className="header-container">
                <Link className="logo" to="/">touge//</Link>
                <nav className="main-nav">
                    <NavLink className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} to="/tracks">tracks</NavLink>
                    <NavLink className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} to="/users">users</NavLink>
                    {isAuthenticated ? (
                        <button
                            type="button"
                            className="nav-link"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
                            onClick={handleLogout}
                        >
                            logout
                        </button>
                    ) : (
                        <NavLink className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')} to="/login">login</NavLink>
                    )}
                </nav>
            </div>
        </header>
    );
}