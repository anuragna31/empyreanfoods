const BASE = import.meta.env.VITE_API_URL || 'https://admin.empyreanfood.com/api';

const TOKEN_KEY = 'api_token';

function getToken() {
    return localStorage.getItem(TOKEN_KEY) || null;
}

function setToken(token: string | null) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
}

async function request(path: string, options: RequestInit = {}, auth = false, noCache = false) {
    const headers: Record<string, string> = {
        'Accept': 'application/json',
    };

    if (noCache) {
        headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
        headers['Pragma'] = 'no-cache';
        headers['Expires'] = '0';
    }

    if (options.body) {
        const isFormDataBody = typeof FormData !== 'undefined' && options.body instanceof FormData;
        const isStringBody = typeof options.body === 'string';
        if (!isFormDataBody && !isStringBody) {
            headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(options.body);
        }
    }

    if (auth) {
        const token = getToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${BASE}${path}`, {
        credentials: 'omit',
        ...options,
        headers: {
            ...headers,
            ...(options.headers as Record<string, string> || {}),
        }
    });

    let data: any = null;
    try {
        data = await res.json();
    } catch (e) { }

    if (!res.ok) {
        const err: any = new Error(data?.errors || 'Request failed');
        err.status = res.status;
        err.data = data;
        throw err;
    }

    return data;
}

export default {
    setToken,
    getToken,

    /* ---------------- EXISTING METHODS (UNCHANGED) ---------------- */

    async submitSupport(form: FormData | Record<string, unknown>) {
        const isFormData = form instanceof FormData;
        return request('/support/submit', {
            method: 'POST',
            body: isFormData ? form : JSON.stringify(form),
            headers: isFormData ? {} : { 'Content-Type': 'application/json' }
        });
    },

    async login(email: string, password: string) {
        return request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
            headers: { 'Content-Type': 'application/json' }
        });
    },

    async register(payload: any) {
        return request('/auth/register', { method: 'POST', body: payload });
    },

    async logout() {
        return request('/profile/logout', { method: 'POST' }, true);
    },

    async getProfile() {
        return request('/profile', { method: 'POST' }, true);
    },

    async getProducts() {
        return request('/products', { method: 'GET' });
    },

    async getCategories() {
        return request('/categories', { method: 'GET' });
    },

    async getCategoryBySlug(slug: string) {
        return request(`/categories/show/${slug}`, { method: 'GET' });
    },

    async getCategoryList() {
        return request('/category', { method: 'GET' });
    },

    async getSubcategoryList(categoryId: string | number) {
        return request(`/subcategory-list/${categoryId}`, { method: 'GET' });
    },

    async getCategoryProducts(slug: string) {
        return request(`/category/${slug}`, { method: 'GET' });
    },

    async getSubcategoryProducts(slug: string) {
        return request(`/subcategory/${slug}`, { method: 'GET' });
    },

    async getProduct(id: string) {
        return request(`/products/show/${id}`, { method: 'GET' });
    },

    async getReviews(productId: string) {
        return request(`/reviews/${productId}`, { method: 'GET' });
    },

    async postReview(body: any) {
        return request('/reviews', { method: 'POST', body }, true);
    },

    async addToWishlist(body: any) {
        return request('/wishlist/store', { method: 'POST', body }, true);
    },

    async getWishlist() {
        return request('/wishlist', { method: 'GET' }, true);
    },

    async removeFromWishlist(productId: string | number) {
        return request(`/wishlist/destroy/${productId}`, { method: 'DELETE' }, true);
    },

    async addToCart(body: any) {
        return request('/cart/addCart', { method: 'POST', body }, !!getToken(), true);
    },

    async removeFromCart(body: any) {
        return request('/cart/removeCart', { method: 'POST', body }, !!getToken(), true);
    },

    async getCart(query?: any) {
        let qp = '';
        if (query) {
            const params = new URLSearchParams(query as any);
            params.set('t', String(Date.now()));
            qp = `?${params.toString()}`;
        } else {
            qp = `?t=${Date.now()}`;
        }
        return request(`/cart/getCart${qp}`, { method: 'GET' }, !!getToken(), true);
    },

    async getOrders() {
        return request('/orders', { method: 'GET' }, true);
    },

    async getOrder(orderId: string | number) {
        return request(`/orders/show/${orderId}`, { method: 'GET' }, true);
    },

    async updateProfile(body: any) {
        return request('/profile/updateProfile', { method: 'POST', body }, true);
    },

    async resetPassword(body: any) {
        return request('/profile/resetPassword', { method: 'POST', body }, true);
    },

    async deleteAccount() {
        return request('/profile/account', { method: 'DELETE' }, true);
    },

    async createPaymentSession(body: any) {
        return request('/payments/create-session', { method: 'POST', body }, true);
    },

    async submitWholesaleApplication(body: any) {
        return request('/wholesale-applications/store', { method: 'POST', body });
    },

    async getWholesaleApplications() {
        return request('/wholesale-applications', { method: 'GET' }, true);
    },

    async createGuestDetails(payload: any) {
        return request('/payments/store-guest-details', {
            method: 'POST',
            body: payload
        });
    },

    async getHomeProducts() {
        return request('/home/products', { method: 'GET' });
    },

    /* ---------------- PAYPAL (UPDATED) ---------------- */

    /**
     * Create PayPal Order
     * Used in PayPalButtons.createOrder()
     */
    async createPaypalPayment(body: any) {
        return request('/paypal/create-payment', { method: 'POST', body }, true);
    },

    /**
     * Capture PayPal Order
     * Used in PayPalButtons.onApprove()
     */
    async capturePaypalOrder(paypalOrderId: string) {
        return request('/paypal/capture-order', {
            method: 'POST',
            body: JSON.stringify({ orderID: paypalOrderId }),
            headers: { 'Content-Type': 'application/json' }
        }, true);
    },

    async forgetPassword(email: string) {
        return request('/forgotpassword', {
            method: 'POST',
            body: JSON.stringify({ email }),
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
