const API_URL = 'http://127.0.0.1:8000/api/records/';

export const recordService = {
    async getByTrack(trackId, filters) {
        let queryUrl = `${API_URL}?track_id=${trackId}`;
        if (filters.modded !== 'all') {
            queryUrl += `&modded=${filters.modded}`;
        }
        if (filters.clean) {
            queryUrl += '&clean=true';
        }

        const response = await fetch(queryUrl, {
            headers: { Accept: 'application/json' },
        });
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        const data = await response.json();
        return data.results ? data.results : data;
    },
};