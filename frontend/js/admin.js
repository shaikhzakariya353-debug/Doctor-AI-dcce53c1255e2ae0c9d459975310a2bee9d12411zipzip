// Admin dashboard logic

import { authManager } from './auth.js';
import * as helpers from './utils/helpers.js';

const escape = (str) => String(str ?? '').replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

async function adminFetch(path, options = {}) {
    const res = await fetch(path, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authManager.getToken()}`,
            ...(options.headers || {})
        }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || data.message || `HTTP ${res.status}`);
    return data;
}

class AdminDashboard {
    constructor() {
        this.attached = false;
    }

    initListeners() {
        if (this.attached) return;

        // Tab switching
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const target = tab.dataset.tab;
                document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
                document.getElementById(`adminTab${target.charAt(0).toUpperCase()+target.slice(1)}`)?.classList.add('active');
            });
        });

        // Admin login form
        document.getElementById('adminLoginForm')?.addEventListener('submit', (e) => this.handleAdminLogin(e));

        // Open/close admin login modal
        document.querySelectorAll('[data-action="admin-login"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('adminLoginModal')?.classList.remove('hidden');
            });
        });
        document.querySelector('.close-admin-modal')?.addEventListener('click', () => {
            document.getElementById('adminLoginModal')?.classList.add('hidden');
        });

        this.attached = true;
    }

    async handleAdminLogin(e) {
        e.preventDefault();
        const email = document.getElementById('adminEmail')?.value;
        const password = document.getElementById('adminPassword')?.value;
        if (!email || !password) {
            helpers.showToast('Email and password required', 'error');
            return;
        }

        try {
            const res = await fetch('/api/auth/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Login failed');

            // Persist as the active session
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('userData', JSON.stringify(data.user));
            authManager.token = data.token;
            authManager.user = data.user;

            helpers.showToast('Welcome, admin!', 'success');
            document.getElementById('adminLoginModal')?.classList.add('hidden');

            // Trigger UI refresh + navigate
            window.dispatchEvent(new CustomEvent('auth:changed'));
            window.router?.navigate('admin');
        } catch (err) {
            helpers.showToast(err.message, 'error');
        }
    }

    async loadDashboard() {
        try {
            await Promise.all([
                this.loadStats(),
                this.loadUsers(),
                this.loadOrders(),
                this.loadAnalyses()
            ]);
        } catch (err) {
            helpers.showToast(`Admin load failed: ${err.message}`, 'error');
        }
    }

    async loadStats() {
        const { stats } = await adminFetch('/api/admin/stats');
        const box = document.getElementById('adminStats');
        if (!box) return;
        box.innerHTML = `
            <div class="stat-card"><div class="stat-num">${stats.userCount}</div><div class="stat-label">Users</div></div>
            <div class="stat-card"><div class="stat-num">${stats.analysisCount}</div><div class="stat-label">Analyses</div></div>
            <div class="stat-card"><div class="stat-num">${stats.orderCount}</div><div class="stat-label">Orders</div></div>
            <div class="stat-card"><div class="stat-num">₹${Math.round(stats.totalRevenue)}</div><div class="stat-label">Revenue</div></div>
        `;
    }

    async loadUsers() {
        const { users } = await adminFetch('/api/admin/users');
        const tbody = document.getElementById('adminUsersBody');
        if (!tbody) return;
        tbody.innerHTML = users.map(u => `
            <tr>
                <td>${escape(u.email)}</td>
                <td>${escape(u.full_name)}</td>
                <td>${escape(u.phone)}</td>
                <td>${u.is_admin ? '✅' : '—'}</td>
                <td>${u.is_active ? '🟢' : '🔴'}</td>
                <td>${new Date(u.created_at).toLocaleDateString()}</td>
                <td>
                    <button class="btn btn--sm btn--secondary" data-toggle-active="${escape(u.id)}" data-current="${u.is_active}">
                        ${u.is_active ? 'Disable' : 'Enable'}
                    </button>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('[data-toggle-active]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.toggleActive;
                const current = btn.dataset.current === 'true';
                try {
                    await adminFetch(`/api/admin/users/${id}/active`, {
                        method: 'PUT',
                        body: JSON.stringify({ isActive: !current })
                    });
                    helpers.showToast('User updated', 'success');
                    this.loadUsers();
                } catch (err) {
                    helpers.showToast(err.message, 'error');
                }
            });
        });
    }

    async loadOrders() {
        const { orders } = await adminFetch('/api/admin/orders');
        const tbody = document.getElementById('adminOrdersBody');
        if (!tbody) return;
        const STATUSES = ['pending','confirmed','shipped','delivered','cancelled'];
        tbody.innerHTML = orders.map(o => `
            <tr>
                <td>${escape((o.id || '').slice(0,8))}</td>
                <td>${escape(o.user_email || '—')}</td>
                <td>₹${escape(o.total_amount)}</td>
                <td><span class="status-pill status-${escape(o.status)}">${escape(o.status)}</span></td>
                <td>${new Date(o.created_at).toLocaleDateString()}</td>
                <td>
                    <select data-order-id="${escape(o.id)}" class="status-select">
                        ${STATUSES.map(s => `<option value="${s}" ${s===o.status?'selected':''}>${s}</option>`).join('')}
                    </select>
                </td>
            </tr>
        `).join('') || `<tr><td colspan="6" style="text-align:center"><em>No orders yet</em></td></tr>`;

        tbody.querySelectorAll('.status-select').forEach(sel => {
            sel.addEventListener('change', async () => {
                const id = sel.dataset.orderId;
                try {
                    await adminFetch(`/api/admin/orders/${id}/status`, {
                        method: 'PUT',
                        body: JSON.stringify({ status: sel.value })
                    });
                    helpers.showToast('Order status updated', 'success');
                    this.loadOrders();
                    this.loadStats();
                } catch (err) {
                    helpers.showToast(err.message, 'error');
                }
            });
        });
    }

    async loadAnalyses() {
        const { analyses } = await adminFetch('/api/admin/analyses');
        const tbody = document.getElementById('adminAnalysesBody');
        if (!tbody) return;
        tbody.innerHTML = analyses.map(a => {
            const symptoms = Array.isArray(a.symptoms) ? a.symptoms.join(', ')
                            : (typeof a.symptoms === 'string' ? a.symptoms : '');
            return `
                <tr>
                    <td>${escape(a.user_email || '—')}</td>
                    <td>${escape(symptoms)}</td>
                    <td>${a.emergency_flag ? '🚨' : '—'}</td>
                    <td>${new Date(a.created_at).toLocaleString()}</td>
                </tr>
            `;
        }).join('') || `<tr><td colspan="4" style="text-align:center"><em>No analyses yet</em></td></tr>`;
    }
}

export const adminDashboard = new AdminDashboard();
window.adminDashboard = adminDashboard;
