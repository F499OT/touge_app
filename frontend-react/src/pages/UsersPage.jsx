import { useState, useEffect } from 'react';
import { userService } from '../services/userService';
import UserModal from '../components/UserModal';

export default function UsersPage() {
    const userSession = JSON.parse(localStorage.getItem('user') || '{}');
    const isAuthenticated = !!userSession.username;
    const isAdmin = userSession.role === 'admin' || userSession.isStaff === true;

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [modalUser, setModalUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadDrivers = async () => {
        try {
            setLoading(true);
            const data = await userService.getAll();
            setUsers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            loadDrivers();
        }
    }, [isAuthenticated]);

    const handleOpenModal = (user = null) => {
        setModalUser(user);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this driver?')) {
            try {
                await userService.delete(id);
                loadDrivers();
            } catch (err) {
                setError(err.message);
            }
        }
    };

    if (!isAuthenticated) {
        return (
            <main className="page-container">
                <div className="error-notification" style={{ display: 'block', marginTop: '40px' }}>
                    Please login to view the driver database.
                </div>
            </main>
        );
    }

    return (
        <main className="page-container">
            <h1 className="section-title">users</h1>

            {isAdmin && (
                <button
                    type="button"
                    className="button-primary"
                    onClick={() => handleOpenModal()}
                >
                    + create user
                </button>
            )}

            {error && <div className="error-notification">{error}</div>}

            <div className="users-grid">
                {loading && <div className="loader">loading drivers database...</div>}

                {!loading && users.map((user) => {
                    const displayName = String(user.beamng_nickname || user.username).toLowerCase();
                    const badgeClass = user.is_staff ? 'badge badge-admin' : 'badge';
                    const roleLabel = user.is_staff ? 'admin' : 'user';

                    return (
                        <div key={user.id} className="user-card">
                            <div className="user-card-info">
                                <img className="user-avatar" src="src/assets/users/default.jpg" alt="" />
                                <div>
                                    {displayName}
                                    <div className={badgeClass}>
                                        {roleLabel}
                                    </div>
                                </div>
                            </div>

                            {isAdmin && (
                                <div className="user-card-actions">
                                    <button
                                        type="button"
                                        className="filter-button"
                                        onClick={() => handleOpenModal(user)}
                                    >
                                        edit
                                    </button>
                                    <button
                                        type="button"
                                        className="filter-button button-danger"
                                        onClick={() => handleDelete(user.id)}
                                    >
                                        del
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {isModalOpen && (
                <UserModal
                    user={modalUser}
                    onClose={() => setIsModalOpen(false)}
                    onSave={loadDrivers}
                />
            )}
        </main>
    );
}