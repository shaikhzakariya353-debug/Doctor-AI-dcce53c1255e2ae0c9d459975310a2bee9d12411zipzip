// ============================================
// FRONTEND ROUTER & PAGE NAVIGATION
// ============================================

import { authManager } from './auth.js';

class Router {
    constructor() {
        this.currentPage = null;
        this.history = [];
        this.pages = {
            landing: 'landingPage',
            symptoms: 'symptomPage',
            loading: 'loadingPage',
            results: 'resultsPage',
            cart: 'cartPage',
            checkout: 'checkoutPage',
            confirmation: 'confirmationPage',
            reports: 'reportsPage',
            orders: 'ordersPage',
            admin: 'adminPage'
        };
    }

    /**
     * Navigate to a page
     */
    async navigate(pageName) {
        // Check if page requires authentication
        const protectedPages = ['symptoms', 'results', 'cart', 'checkout', 'confirmation', 'reports', 'orders'];
        const adminPages = ['admin'];

        if (protectedPages.includes(pageName)) {
            if (!authManager.isAuthenticated()) {
                console.warn('Access denied: Not authenticated. Redirecting to landing page.');
                this.showPage('landing');
                this.currentPage = 'landing';
                return false;
            }
        }
        if (adminPages.includes(pageName)) {
            const u = authManager.getCurrentUser();
            if (!authManager.isAuthenticated() || !u?.isAdmin) {
                console.warn('Access denied: admin only.');
                this.showPage('landing');
                this.currentPage = 'landing';
                return false;
            }
        }

        // Track history (avoid pushing duplicates)
        if (this.currentPage && this.currentPage !== pageName) {
            this.history.push(this.currentPage);
            if (this.history.length > 30) this.history.shift();
        }

        // Hide all pages
        this.hideAllPages();

        // Show requested page
        this.showPage(pageName);
        this.currentPage = pageName;

        // Update back-button visibility
        this._updateBackButton();

        return true;
    }

    /**
     * Go back to the previous page (if any)
     */
    back() {
        if (this.history.length === 0) return false;
        const prev = this.history.pop();
        this.hideAllPages();
        this.showPage(prev);
        this.currentPage = prev;
        this._updateBackButton();
        return true;
    }

    _updateBackButton() {
        const btn = document.getElementById('backBtn');
        if (!btn) return;
        // Hide back on the landing page or if no history
        if (this.currentPage === 'landing' || this.history.length === 0) {
            btn.classList.add('hidden');
        } else {
            btn.classList.remove('hidden');
        }
    }

    /**
     * Show specific page
     */
    showPage(pageName) {
        const pageId = this.pages[pageName];
        if (!pageId) {
            console.error(`Page not found: ${pageName}`);
            return false;
        }

        const pageElement = document.getElementById(pageId);
        if (pageElement) {
            pageElement.classList.add('active');
            
            // Trigger page-specific logic
            this.onPageShow(pageName);
            
            return true;
        }

        return false;
    }

    /**
     * Hide all pages
     */
    hideAllPages() {
        Object.values(this.pages).forEach(pageId => {
            const element = document.getElementById(pageId);
            if (element) {
                element.classList.remove('active');
            }
        });
    }

    /**
     * Page-specific initialization on show
     */
    onPageShow(pageName) {
        switch (pageName) {
            case 'landing':
                this.initializeLandingPage();
                break;
            case 'symptoms':
                this.initializeSymptomsPage();
                break;
            case 'cart':
                this.initializeCartPage();
                break;
            case 'checkout':
                if (typeof window.initializeCheckoutPage === 'function') {
                    window.initializeCheckoutPage();
                }
                break;
            case 'reports':
                window.reportScanner?.init();
                break;
            case 'orders':
                if (typeof window.loadUserOrders === 'function') {
                    window.loadUserOrders();
                }
                break;
            case 'admin':
                window.adminDashboard?.initListeners();
                window.adminDashboard?.loadDashboard();
                break;
            default:
                break;
        }
    }

    /**
     * Initialize landing page
     */
    initializeLandingPage() {
        const registerBtn = document.querySelector('[data-action="register"]');
        const loginBtn = document.querySelector('[data-action="login"]');

        if (registerBtn) {
            registerBtn.onclick = () => this.openRegisterModal();
        }

        if (loginBtn) {
            loginBtn.onclick = () => this.openLoginModal();
        }
    }

    /**
     * Initialize symptoms page
     */
    initializeSymptomsPage() {
        // Symptoms page should already have listeners attached in app.js
        console.log('Symptoms page initialized');
    }

    /**
     * Initialize cart page
     */
    initializeCartPage() {
        // displayCart is exposed on window by app.js to bridge module scopes
        const displayCart = window.displayCart || (() => {});
        console.log('Cart page initialized');
        displayCart();
    }

    /**
     * Open register modal
     */
    openRegisterModal() {
        const modal = document.getElementById('registerModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    /**
     * Open login modal
     */
    openLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    /**
     * Close modal
     */
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    /**
     * Get current page
     */
    getCurrentPage() {
        return this.currentPage;
    }

    /**
     * Redirect to landing page
     */
    redirectToLanding() {
        this.navigate('landing');
    }

    /**
     * Redirect to symptoms page
     */
    redirectToSymptoms() {
        this.navigate('symptoms');
    }
}

// Export singleton instance
export const router = new Router();
