const API_URL = '/.netlify/functions/api';

class Database {
    constructor() {
        this.token = localStorage.getItem('admin_token');
    }

    async request(endpoint, options = {}) {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.token}`,
                ...options.headers
            }
        });
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${await response.text()}`);
        }
        
        return response.json();
    }

    // Packages
    async getPackages() {
        return this.request('/packages');
    }

    async createPackage(data) {
        return this.request('/packages', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async updatePackage(id, data) {
        return this.request(`/packages/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async deletePackage(id) {
        return this.request(`/packages/${id}`, {
            method: 'DELETE'
        });
    }

    // Users
    async getUsers() {
        return this.request('/users');
    }

    async createUser(data) {
        return this.request('/users', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // Content
    async getContent() {
        return this.request('/content');
    }

    async updateContent(id, data) {
        return this.request(`/content/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }
}

const db = new Database();