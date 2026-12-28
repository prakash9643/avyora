import axios from "axios";
import { getEncryptedItem, removeEncryptedItem, AUTH_STORAGE_KEY } from "../utils/storage";

// Retrieve backend URL from Vite environment variables
const API_BASE_URL =
	import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

// Create configured Axios instance
export const api = axios.create({
	baseURL: API_BASE_URL,
	headers: {
		"Content-Type": "application/json",
	},
	timeout: 15000,
});

// Request interceptor: Attach JWT token from encrypted localStorage
api.interceptors.request.use(
	(config) => {
		const session = getEncryptedItem(AUTH_STORAGE_KEY);
		const token = session?.token;

		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}

		return config;
	},
	(error) => {
		return Promise.reject(error);
	},
);

// Response interceptor: Handle global responses and unauthenticated states
api.interceptors.response.use(
	(response) => {
		return response;
	},
	(error) => {
		if (error.response?.status === 401) {
			const isAuthEndpoint =
				error.config?.url?.includes("/user/login") ||
				error.config?.url?.includes("/user/register");

			// If token expired on protected requests, clear stale encrypted session
			if (!isAuthEndpoint) {
				removeEncryptedItem(AUTH_STORAGE_KEY);
				window.dispatchEvent(new CustomEvent("avyora:unauthorized"));
			}
		}

		return Promise.reject(error);
	},
);

// Convenient Auth API helpers
export const authApi = {
	login: (credentials) => api.post("/user/login", credentials),
	register: (userData) => api.post("/user/register", userData),
	requestPasswordReset: (data) => api.post("/user/forgot-password", data),
	resetPassword: (data) => api.post("/user/reset-password", data),
	getMe: () => api.get("/user/me"),
	getAddress: () => api.get("/user/address"),
	setAddress: (addressData) => api.put("/user/address", addressData),
};

// Automation & WhatsApp API helpers
export const automationApi = {
	getSettings: () => api.get("/automation/settings"),
	updateSettings: (data) => api.put("/automation/settings", data),
	getLogs: (limit = 50) => api.get(`/automation/logs?limit=${limit}`),
	testNotification: (payload) => api.post("/automation/test", payload),
};

// Order & Tracking API helpers
export const orderApi = {
	getMyOrders: () => api.get("/order/my-orders"),
	getSingleOrder: (id) => api.get(`/order/${id}`),
	trackOrder: (payload) => api.post("/order/track", payload),
	cancelOrder: (id, payload = {}) => api.put(`/order/${id}/cancel`, payload),
	processRefund: (id) => api.post(`/order/${id}/refund`),
	markManualRefund: (id, data = {}) => api.post(`/order/${id}/manual-refund`, data),
};

// Newsletter API helpers
export const newsletterApi = {
	subscribe: (email, source = "website") =>
		api.post("/newsletter", { email, source }),
	getSubscribers: () => api.get("/newsletter"),
	getSingleSubscriber: (id) => api.get(`/newsletter/${id}`),
	updateSubscriber: (id, data) => api.put(`/newsletter/${id}`, data),
	deleteSubscriber: (id) => api.delete(`/newsletter/${id}`),
	exportCsv: () =>
		api.get("/newsletter/export/csv", { responseType: "blob" }),
};

export const contactApi = {
	submit: (data) => api.post("/contact", data),
	getAll: () => api.get("/contact"),
	delete: (id) => api.delete(`/contact/${id}`),
};

export const postApi = {
	getPublished: () => api.get("/post"),
	getBySlug: (slug) => api.get(`/post/slug/${encodeURIComponent(slug)}`),
	getAll: () => api.get("/post/admin"),
	create: (data) => api.post("/post", data),
	update: (id, data) => api.put(`/post/${id}`, data),
	delete: (id) => api.delete(`/post/${id}`),
};

// Coupon API helpers
export const couponApi = {
	validate: (code, amount) => api.post("/coupon/validate", { code, amount }),
	getAll: () => api.get("/coupon"),
	getSingle: (id) => api.get(`/coupon/${id}`),
	create: (data) => api.post("/coupon", data),
	update: (id, data) => api.put(`/coupon/${id}`, data),
	delete: (id) => api.delete(`/coupon/${id}`),
};

export default api;

