const auth = {
    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    async login(email, password) {
        try {
            const data = await api.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
            
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            
            this.redirectBasedOnRole(data.role);
        } catch (error) {
            console.error('Login failed', error);
        }
    },

    async register(name, email, password, phone) {
        try {
            const data = await api.request('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, password, phone })
            });
            
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            
            window.location.href = '/frontend/index.html';
        } catch (error) {
            console.error('Registration failed', error);
        }
    },

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/frontend/login.html';
    },

    redirectBasedOnRole(role) {
        switch (role) {
            case 'Admin':
                window.location.href = '/frontend/admin-dashboard.html';
                break;
            case 'Pharmacist':
                window.location.href = '/frontend/pharmacist-dashboard.html';
                break;
            case 'Rider':
                window.location.href = '/frontend/rider-dashboard.html';
                break;
            default:
                window.location.href = '/frontend/index.html';
        }
    },

    checkAuth(requiredRole = null) {
        const user = this.getUser();
        if (!user) {
            window.location.href = '/frontend/login.html';
            return false;
        }

        if (requiredRole && user.role !== requiredRole && user.role !== 'Admin') {
            api.showToast('Unauthorized access', 'error');
            this.redirectBasedOnRole(user.role);
            return false;
        }
        return true;
    }
};

// Handle logout button clicks globally
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            auth.logout();
        });
    }

    const userNameDisplay = document.getElementById('user-name-display');
    const user = auth.getUser();
    if (userNameDisplay && user) {
        userNameDisplay.textContent = user.name;
    }
});
