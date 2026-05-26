const API_URL = 'http://127.0.0.1:8000/api/tracks/';

export const trackService = {
    async getAll() {
        const response = await fetch(API_URL, {
            headers: { Accept: 'application/json' },
        });
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        const data = await response.json();
        return data.results ? data.results : data;
    },
};