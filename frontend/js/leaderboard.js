// js/leaderboard.js

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const trackId = urlParams.get('track_id');

    const API_URL = 'http://127.0.0.1:8000/api/records/';
    const rowsContainer = document.getElementById('leaderboard-rows');
    const pageTitle = document.getElementById('leaderboard-title');
    const filterButtons = document.querySelectorAll('.filter-button');

    const filters = {
        modded: 'all',
        clean: 'false',
    };

    function formatTime(ms) {
        if (!ms) return '--:--.---';
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        const milliseconds = ms % 1000;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
    }

    function parseAssists(record) {
        const assists = [];
        if (record.assist_abs) assists.push('ABS');
        if (record.assist_esc) assists.push('ESC');
        return assists.length > 0 ? assists.join(' ') : 'none';
    }

    async function fetchLeaderboard() {
        if (!trackId) {
            pageTitle.textContent = 'leaderboard // unknown track';
            rowsContainer.innerHTML = '<div class="error-notification" style="display:block;">Track identifier missing in URL.</div>';
            return;
        }

        rowsContainer.innerHTML = '<div class="loader">loading track records...</div>';

        let queryUrl = `${API_URL}?track_id=${trackId}`;
        if (filters.modded !== 'all') queryUrl += `&modded=${filters.modded}`;
        if (filters.clean === 'true') queryUrl += '&clean=true';

        try {
            const response = await fetch(queryUrl, {
                headers: {
                    Accept: 'application/json',
                },
            });

            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
            const responseData = await response.json();

            const records = responseData.results ? responseData.results : responseData;

            if (!Array.isArray(records)) throw new Error('Backend returned non-array data structure.');

            if (records.length > 0) {
                const trackRaw = (records[0].track_details && records[0].track_details.name) || `track ${trackId}`;
                pageTitle.textContent = `leaderboard // ${String(trackRaw).toLowerCase()}`;
            } else {
                pageTitle.textContent = 'leaderboard // empty grid';
                rowsContainer.innerHTML = '<div class="error-notification" style="display:block;">No records found for this track.</div>';
                return;
            }

            rowsContainer.innerHTML = '';

            records.forEach((record, index) => {
                const posStr = (index + 1).toString().padStart(2, '0');
                const isFirst = index === 0 ? 'result-first' : '';

                const s1 = record.sectors && record.sectors[0] ? formatTime(record.sectors[0].sector_time_ms) : '--:--.---';
                const s2 = record.sectors && record.sectors[1] ? formatTime(record.sectors[1].sector_time_ms) : '--:--.---';
                const s3 = record.sectors && record.sectors[2] ? formatTime(record.sectors[2].sector_time_ms) : '--:--.---';

                const cutLabel = record.is_lane_cutting ? '<span class="badge-cut">[CUT]</span>' : '';

                // ВОДІЙ: Працює як годинник
                const driverRaw = (record.driver_details
                    && (record.driver_details.beamng_nickname || record.driver_details.username))
                    || `pilot_${record.driver || 'unknown'}`;

                // ТАЧКА: Тепер дійсно бере brand та model_name
                let carRaw = `car_${record.car || 'unknown'}`;
                let carClassTag = '';

                if (record.car_details) {
                    if (record.car_details.brand && record.car_details.model_name) {
                        carRaw = `${record.car_details.brand} ${record.car_details.model_name}`;
                    }
                    if (record.car_details.car_class_details
                        && record.car_details.car_class_details.name) {
                        const rawClassName = record.car_details.car_class_details.name;
                        const className = String(rawClassName).toLowerCase();
                        carClassTag = `<span class="car-class-tag">${className}</span>`;
                    }
                }

                const weatherRaw = record.weather || 'clear';
                const tyreRaw = record.tire_compound || 'sport';

                const rowHtml = `
                    <div class="result-row ${isFirst} grid-telemetry">
                        <div class="position">${posStr}</div>
                        <div class="driver">
                            ${String(driverRaw).toLowerCase()} ${cutLabel}
                        </div>
                        <div class="car-info">
                            ${String(carRaw).toLowerCase()} ${carClassTag}
                        </div>
                        <div class="sector-time">${s1}</div>
                        <div class="sector-time">${s2}</div>
                        <div class="sector-time">${s3}</div>
                        <div class="weather-info">${String(weatherRaw).toLowerCase()}</div>
                        <div class="tyre-info">${String(tyreRaw).toLowerCase()}</div>
                        <div class="assists-info">${parseAssists(record)}</div>
                        <div class="final-time">${formatTime(record.total_time_ms)}</div>
                    </div>
                `;
                rowsContainer.insertAdjacentHTML('beforeend', rowHtml);
            });
        } catch (error) {
            pageTitle.textContent = 'leaderboard // connection lost';
            rowsContainer.innerHTML = `<div class="error-notification" style="display:block;">Frontend Crash: ${error.message}</div>`;
        }
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', (e) => {
            // Клік фіксується чітко на кнопці, навіть якщо всередині є іконки чи спани
            const target = e.currentTarget;

            if (target.hasAttribute('data-modded')) {
                document.querySelectorAll('[data-modded]').forEach((b) => b.classList.remove('active'));
                target.classList.add('active');
                filters.modded = target.getAttribute('data-modded');
            }
            if (target.hasAttribute('data-clean')) {
                target.classList.toggle('active');
                filters.clean = target.classList.contains('active') ? 'true' : 'false';
            }
            fetchLeaderboard();
        });
    });

    fetchLeaderboard();
});
