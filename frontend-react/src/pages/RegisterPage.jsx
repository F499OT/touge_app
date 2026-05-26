import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { userService } from '../services/userService';

export default function RegisterPage() {
    const [username, setUsername] = useState('');
    const [nickname, setNickname] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [errorFields, setErrorFields] = useState(false);
    const [errorMatch, setErrorMatch] = useState(false);
    const [mainError, setMainError] = useState('');

    const navigate = useNavigate();

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();

        setErrorFields(false);
        setErrorMatch(false);
        setMainError('');

        const trimmedUser = username.trim();
        const trimmedNick = nickname.trim();

        if (!trimmedUser || !trimmedNick || password.length < 6) {
            setErrorFields(true);
            return;
        }

        if (password !== confirmPassword) {
            setErrorMatch(true);
            return;
        }

        const payload = {
            username: trimmedUser,
            beamng_nickname: trimmedNick,
            password: password,
        };

        try {
            await userService.create(payload);
            navigate('/login');
        } catch (err) {
            setMainError(err.message || 'Registration failed. Username might be taken.');
        }
    };

    return (
        <main className="auth">
            <div className="auth-box">
                <h1 className="auth-title">register</h1>

                {mainError && (
                    <div className="error-notification" style={{ marginBottom: '15px' }}>
                        {mainError}
                    </div>
                )}

                {errorFields && (
                    <div className="error-notification" style={{ marginBottom: '15px' }}>
                        All fields are required. Password must be 6+ characters.
                    </div>
                )}

                {errorMatch && (
                    <div className="error-notification" style={{ marginBottom: '15px' }}>
                        Passwords do not match!
                    </div>
                )}

                <form onSubmit={handleRegisterSubmit} autoComplete="off">
                    <div className="input-group">
                        <input
                            className="input"
                            type="text"
                            placeholder="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <input
                            className="input"
                            type="text"
                            placeholder="beamng nickname"
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <input
                            className="input"
                            type="password"
                            placeholder="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div className="input-group">
                        <input
                            className="input"
                            type="password"
                            placeholder="confirm password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="button-primary"
                        style={{ width: '100%', marginTop: '10px' }}
                    >
                        sign up
                    </button>
                </form>

                <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
                    <Link to="/login" className="text-muted" style={{ textDecoration: 'underline' }}>
                        already have an account? login
                    </Link>
                </div>
            </div>
        </main>
    );
}