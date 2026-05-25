// js/users.js

document.addEventListener('DOMContentLoaded', () => {
    const usersContainer = document.getElementById('users-container');
    const createUserForm = document.getElementById('create-user-form');
    const modalError = document.getElementById('modal-error');

    // Заміни на свій реальний ендпоінт для пілотів/юзерів
    const API_URL = 'http://127.0.0.1:8000/api/drivers/';

    // 1. ЗАВАНТАЖЕННЯ І ВІДМАЛЬОВКА КОРИСТУВАЧІВ
    async function fetchUsers() {
        try {
            const response = await fetch(API_URL, {
                headers: { Accept: 'application/json' },
            });

            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

            const responseData = await response.json();
            const users = responseData.results ? responseData.results : responseData;

            usersContainer.innerHTML = '';

            if (!Array.isArray(users) || users.length === 0) {
                usersContainer.innerHTML = '<div class="error-notification" style="grid-column: 1 / -1;">No drivers found.</div>';
                return;
            }

            users.forEach((user) => {
                // Визначаємо бейдж (якщо є поле role або is_staff)
                const isAdmin = user.is_staff || user.role === 'admin';
                const badgeHtml = isAdmin ? '<div class="badge badge-admin">admin</div>' : '<div class="badge">user</div>';

                // Використовуємо beamng_nickname або username
                const displayName = user.beamng_nickname || user.username || `Pilot_${user.id}`;

                const userCard = `
                    <div class="user-card">
                        <img class="user-avatar" src="assets/users/default.jpg" onerror="this.style.display='none'" alt="">
                        <div>
                            ${String(displayName).toLowerCase()}
                            ${badgeHtml}
                        </div>
                    </div>
                `;
                usersContainer.insertAdjacentHTML('beforeend', userCard);
            });
        } catch (error) {
            usersContainer.innerHTML = `<div class="error-notification" style="grid-column: 1 / -1;">Failed to load users: ${error.message}</div>`;
        }
    }

    // 2. СТВОРЕННЯ НОВОГО КОРИСТУВАЧА (ОБРОБКА ФОРМИ)
    if (createUserForm) {
        createUserForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Зупиняємо стандартну відправку форми
            modalError.style.display = 'none';

            const username = document.getElementById('reg-username').value;
            const nickname = document.getElementById('reg-nickname').value;
            const password = document.getElementById('reg-password').value;
            const confirmPassword = document.getElementById('reg-password-confirm').value;

            // Валідація паролів на фронтенді
            if (password !== confirmPassword) {
                modalError.textContent = 'Passwords do not match!';
                modalError.style.display = 'block';
                return;
            }

            const payload = {
                username,
                beamng_nickname: nickname,
                password,
            };

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify(payload),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(JSON.stringify(errorData));
                }

                // Якщо успішно:
                createUserForm.reset(); // Очищаємо форму
                window.location.hash = '#';
                document.getElementById('create-user').style.display = 'none';
                fetchUsers(); // Оновлюємо список без перезавантаження сторінки
            } catch (error) {
                modalError.textContent = 'Failed to create user. Check console for details.';
                modalError.style.display = 'block';
            }
        });
    }

    // Запускаємо завантаження при старті
    fetchUsers();
});
