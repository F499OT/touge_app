const API_URL = 'http://127.0.0.1:8000/api/drivers/';

export const userService = {
    async getAll() {
        const response = await fetch(API_URL, {
            headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('Failed to fetch users');
        const data = await response.json();
        return data.results ? data.results : data;
    },

    async create(userData) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(userData),
        });
        if (!response.ok) throw new Error('Failed to create user');
        return response.json();
    },

    async update(id, userData) {
        const response = await fetch(`${API_URL}${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
            body: JSON.stringify(userData),
        });
        if (!response.ok) throw new Error('Failed to update user');
        return response.json();
    },

    async delete(id) {
        const response = await fetch(`${API_URL}${id}/`, {
            method: 'DELETE',
            headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('Failed to delete user');
        return true;
    },
};