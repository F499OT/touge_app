import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userService } from '../services/userService';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const [errorUsername, setErrorUsername] = useState(false);
    const [errorPassword, setErrorPassword] = useState(false);
    const [mainError, setMainError] = useState('');

    const navigate = useNavigate();

    const handleLoginSubmit = async (e) => {
        e.preventDefault();

        setErrorUsername(false);
        setErrorPassword(false);
        setMainError('');

        const trimmedUsername = username.trim();
        let isValid = true;

        if (trimmedUsername === '') {
            setErrorUsername(true);
            isValid = false;
        }

        if (password.length < 6) {
            setErrorPassword(true);
            isValid = false;
        }

        if (!isValid) {
            return;
        }

        try {
            const allUsers = await userService.getAll();

            const dbUser = allUsers.find(
                (u) => u.username === trimmedUsername &&
                       u.password === password &&
                       u.password !== ''
            );

            if (!dbUser) {
                setMainError('Invalid driver credentials or unverified account.');
                return;
            }

            const userSession = {
                username: dbUser.username,
                role: dbUser.is_staff ? 'admin' : 'user',
                isStaff: dbUser.is_staff
            };

            localStorage.setItem('user', JSON.stringify(userSession));
            navigate('/tracks');
        } catch (err) {
            setMainError('Database connection error. Code 500.');
        }
    };

    return (
        <main className="auth">
            <div className="auth-box">
                <h1 className="auth-title">login</h1>

                {mainError && (
                    <div className="error-notification" style={{ marginBottom: '15px' }}>
                        {mainError}
                    </div>
                )}

                <form onSubmit={handleLoginSubmit} autoComplete="off">
                    <div className="input-group">
                        <input
                            className="input"
                            type="text"
                            placeholder="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                        {errorUsername && (
                            <span className="validation-error" style={{ color: '#ff2a4b', fontSize: '12px', marginTop: '5px', display: 'block' }}>
                                Username is required to access telemetry
                            </span>
                        )}
                    </div>

                    <div className="input-group">
                        <input
                            className="input"
                            type="password"
                            placeholder="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        {errorPassword && (
                            <span className="validation-error" style={{ color: '#ff2a4b', fontSize: '12px', marginTop: '5px', display: 'block' }}>
                                Password must be at least 6 characters long
                            </span>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="button-primary"
                        style={{ width: '100%', marginTop: '10px' }}
                    >
                        sign in
                    </button>
                </form>

                <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
                    <Link to="/register" className="text-muted" style={{ textDecoration: 'underline' }}>
                        new driver? create an account
                    </Link>
                </div>
            </div>
        </main>
    );
}