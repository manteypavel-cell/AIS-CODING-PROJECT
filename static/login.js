document.addEventListener('DOMContentLoaded', () => {
    // 1. Handle Login Form (runs on login.html)
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            const errorBox = document.getElementById('loginError');

            if (errorBox) errorBox.style.display = 'none';

            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json();

                if (data.success) {
                    // Cookie is saved -> go to protected dashboard
                    window.location.href = '/login';
                } else if (errorBox) {
                    errorBox.textContent = data.message || 'Login failed.';
                    errorBox.style.display = 'block';
                }
            } catch (err) {
                if (errorBox) {
                    errorBox.textContent = 'Cannot connect to server.';
                    errorBox.style.display = 'block';
                }
            }
        });
    }

    // 2. Handle Logout Button (runs on dashboard.html)
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await fetch('/api/auth/logout', { method: 'POST' });
            window.location.href = '/login';
        });
    }
});

async function loadDashboardData() {
    const res = await fetch('/api/stats');
    if (res.status === 401) {
        window.location.href = '/login';
        return;
    }
    const data = await res.json();
    if (data.success) {
        document.getElementById('statNewsCount').textContent = data.stats.totalNews;
        document.getElementById('statGalleryCount').textContent = data.stats.totalGallery;
    }
}
