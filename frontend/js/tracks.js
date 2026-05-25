// js/tracks.js

document.addEventListener('DOMContentLoaded', () => {
    const tracksContainer = document.getElementById('tracks-container');
    const API_URL = 'http://127.0.0.1:8000/api/tracks/';

    async function fetchTracks() {
        try {
            // Примусово просимо JSON (як ми робили в лідерборді)
            const response = await fetch(API_URL, {
                headers: { Accept: 'application/json' },
            });

            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

            const responseData = await response.json();

            // Захист від пагінації
            const tracks = responseData.results ? responseData.results : responseData;

            tracksContainer.innerHTML = '';

            if (!Array.isArray(tracks) || tracks.length === 0) {
                tracksContainer.innerHTML = '<div class="error-notification" style="grid-column: 1 / -1;">No tracks found in the database.</div>';
                return;
            }

            tracks.forEach((track) => {
                // 1. ДИНАМІЧНИЙ НАПРЯМОК: беремо те, що віддає БД (dh або uh)
                const dir = track.direction ? track.direction.toLowerCase() : 'unk';

                // 2. РОЗУМНА КАРТИНКА: беремо лише перше слово до пробілу
                // "akina (haruna)" -> "akina" -> "assets/tracks/akina.jpg"
                const safeImageName = track.name.toLowerCase().split(' ')[0];
                const imageUrl = `assets/tracks/${safeImageName}.jpg`;

                const trackCard = `
                    <a href="leaderboard.html?track_id=${track.id}" class="track-card-link">
                        <article class="track-card">
                            <img class="track-preview" src="${imageUrl}" onerror="this.style.display='none'" alt="${track.name}">
                            <div class="track-body">
                                <h2 class="track-name">${track.name.toLowerCase()}</h2>
                                <div class="track-mode">
                                    <div class="track-tag">${dir}</div>
                                </div>
                                <div class="track-stats">
                                    <div class="track-stat">length<br>${track.length_km} km</div>
                                    <div class="track-stat">status<br>active</div>
                                </div>
                            </div>
                        </article>
                    </a>
                `;
                tracksContainer.insertAdjacentHTML('beforeend', trackCard);
            });
        } catch (error) {
            tracksContainer.innerHTML = `
                <div class="error-notification" style="grid-column: 1 / -1;">
                    Failed to connect to backend API: ${error.message}
                </div>
            `;
        }
    }

    fetchTracks();
});
