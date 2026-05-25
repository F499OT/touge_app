// js/login.js

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');

    // Елементи для виводу помилок
    const errorUsername = document.getElementById('error-username');
    const errorPassword = document.getElementById('error-password');
    const mainError = document.getElementById('main-error');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Забороняємо формі перезавантажувати сторінку

        // 1. Скидаємо всі повідомлення про помилки перед новою перевіркою
        errorUsername.style.display = 'none';
        errorPassword.style.display = 'none';
        mainError.style.display = 'none';

        // Зчитуємо дані з полів (обрізаючи зайві пробіли)
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        let isValid = true;

        // 2. ВАЛІДАЦІЯ ЮЗЕРНЕЙМУ
        if (username === '') {
            errorUsername.style.display = 'block';
            isValid = false;
        }

        // 3. ВАЛІДАЦІЯ ПАРОЛЯ
        if (password.length < 6) {
            errorPassword.style.display = 'block';
            isValid = false;
        }

        // Якщо хоч одне поле не пройшло перевірку — зупиняємо логін
        if (!isValid) {
            return;
        }

        // 4. ІМІТАЦІЯ АВТОРИЗАЦІЇ
        // Для Лаби 2 цього достатньо. На реальному проекті тут був би fetch запит
        // до POST /api/token/ або /api/login/ для отримання JWT-токена.

        // Зробимо невеличку пасхалку: якщо введено неправильний пароль для адміна,
        // покажемо глобальну помилку "Invalid credentials"
        if (username === 'admin' && password !== 'touge123') {
            mainError.style.display = 'block';
            return;
        }

        // Якщо все успішно — перекидаємо користувача на сторінку з трасами
        window.location.href = 'tracks.html';
    });
});
