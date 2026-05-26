import { useState } from 'react';
import PropTypes from 'prop-types';
import { userService } from '../services/userService';

export default function UserModal({ user, onClose, onSave }) {
    const [username, setUsername] = useState(user?.username || '');
    const [nickname, setNickname] = useState(user?.beamng_nickname || '');
    const [password, setPassword] = useState('');
    const [isStaff, setIsStaff] = useState(user?.is_staff || false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = { username, beamng_nickname: nickname, is_staff: isStaff };
        if (password) payload.password = password;

        try {
            if (user?.id) {
                await userService.update(user.id, payload);
            } else {
                await userService.create(payload);
            }
            onSave();
            onClose();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="modal" style={{ display: 'flex' }}>
            <div className="modal-content">
                <h2>{user ? 'edit user' : 'create user'}</h2>
                {error && <div className="error-notification">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <input className="input" type="text" placeholder="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
                    <input className="input" type="text" placeholder="beamng nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} required />
                    <input className="input" type="password" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required={!user} />

                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0 20px' }}>
                        <input type="checkbox" checked={isStaff} onChange={(e) => setIsStaff(e.target.checked)} />
                        <span>Is Administrator</span>
                    </label>

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="submit" className="button-primary" style={{ flex: 1 }}>save</button>
                        <button type="button" className="button-secondary" style={{ flex: 1 }} onClick={onClose}>cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

UserModal.propTypes = {
    user: PropTypes.shape({
        id: PropTypes.number,
        username: PropTypes.string,
        beamng_nickname: PropTypes.string,
        is_staff: PropTypes.bool,
    }),
    onClose: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
};

UserModal.defaultProps = {
    user: null,
};