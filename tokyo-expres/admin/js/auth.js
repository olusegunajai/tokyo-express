class Auth {
    constructor() {
        this.token = localStorage.getItem('admin_token');
        this.user = JSON.parse(localStorage.getItem('admin_user') || 'null');
        
        this.checkAuth();
    }

    checkAuth() {
        const publicPages = ['/admin/index.html', '/admin/'];
        const currentPage = window.location.pathname;
        
        if (!this.token && !publicPages.some(page => currentPage.endsWith(page))) {
            window.location.href = '/admin/index.html';
        }
        
        if (this.token && publicPages.some(page => currentPage.endsWith(page))) {
            window.location.href = '/admin/dashboard.html';
        }
    }

    async login(email, password) {
        try {
            const response = await fetch('/.netlify/functions/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                localStorage.setItem('admin_token', data.token);
                localStorage.setItem('admin_user', JSON.stringify(data.user));
                window.location.href = '/admin/dashboard.html';
                return true;
            } else {
                throw new Error(data.error || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    logout() {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        window.location.href = '/admin/index.html';
    }

    getToken() {
        return this.token;
    }

    isAdmin() {
        return this.user?.role === 'admin';
    }
}

const auth = new Auth();

// Logout handler
document.getElementById('logout')?.addEventListener('click', (e) => {
    e.preventDefault();
    auth.logout();
});