import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi } from "../services/api";
import { customerService } from "../services/shopify/customerService";
import {
	saveEncryptedItem,
	getEncryptedItem,
	removeEncryptedItem,
	AUTH_STORAGE_KEY,
} from "../utils/storage";

const SHOPIFY_CUSTOMER_SESSION_KEY = "avyora_shopify_customer_session";

export const AuthContext = createContext(null);

function readCustomerSession() {
	try {
		const raw = sessionStorage.getItem(SHOPIFY_CUSTOMER_SESSION_KEY);
		return raw ? JSON.parse(raw) : null;
	} catch (error) {
		console.error("Could not read the Shopify customer session:", error);
		return null;
	}
}

function getCustomerProfile(customer) {
	const address = customer.defaultAddress;
	return {
		...customer,
		name:
			customer.displayName ||
			[customer.firstName, customer.lastName].filter(Boolean).join(" "),
		shippingAddress: address
			? {
					addressLine1: address.address1,
					addressLine2: address.address2,
					city: address.city,
					state: address.province,
					pinCode: address.zip,
					country: address.country,
				}
			: null,
	};
}

function persistCustomerSession(session) {
	try {
		sessionStorage.setItem(
			SHOPIFY_CUSTOMER_SESSION_KEY,
			JSON.stringify(session),
		);
	} catch (error) {
		console.error("Could not save the Shopify customer session:", error);
	}
}

function clearCustomerSession() {
	try {
		sessionStorage.removeItem(SHOPIFY_CUSTOMER_SESSION_KEY);
	} catch (error) {
		console.error("Could not clear the Shopify customer session:", error);
	}
}

export function AuthProvider({ children }) {
	const initialLegacySession = getEncryptedItem(AUTH_STORAGE_KEY);
	const initialShopifySession = readCustomerSession();
	const initialSession =
		initialLegacySession?.token
			? { type: "legacy", ...initialLegacySession }
			: initialShopifySession?.accessToken
				? {
						type: "shopify",
						token: initialShopifySession.accessToken,
						user: initialShopifySession.user,
					}
				: { type: null, token: null, user: null };

	const [authType, setAuthType] = useState(initialSession.type);
	const [user, setUser] = useState(initialSession.user || null);
	const [token, setToken] = useState(initialSession.token || null);
	const [loading, setLoading] = useState(true);

	const persistLegacySession = useCallback((newToken, newUser) => {
		setAuthType(newToken ? "legacy" : null);
		setToken(newToken);
		setUser(newUser);
		clearCustomerSession();
		if (newToken && newUser) {
			saveEncryptedItem(AUTH_STORAGE_KEY, { token: newToken, user: newUser });
		} else {
			removeEncryptedItem(AUTH_STORAGE_KEY);
		}
	}, []);

	const persistShopifySession = useCallback((newToken, expiresAt, newUser) => {
		setAuthType("shopify");
		setToken(newToken);
		setUser(newUser);
		removeEncryptedItem(AUTH_STORAGE_KEY);
		persistCustomerSession({
			accessToken: newToken,
			expiresAt,
			user: newUser,
		});
	}, []);

	const logout = useCallback(() => {
		if (authType === "shopify" && token) {
			customerService.logout(token).catch((error) => {
				console.error("Shopify customer sign-out request failed:", error);
			});
			clearCustomerSession();
			setAuthType(null);
			setToken(null);
			setUser(null);
			return;
		}
		persistLegacySession(null, null);
	}, [authType, persistLegacySession, token]);

	const refreshUser = useCallback(async () => {
		try {
			if (authType === "legacy") {
				const currentSession = getEncryptedItem(AUTH_STORAGE_KEY);
				if (!currentSession?.token) {
					persistLegacySession(null, null);
					return null;
				}
				const response = await authApi.getMe();
				const userData = response.data?.data;
				if (!userData) throw new Error("The existing session returned no user.");
				const displayName =
					[userData.firstName, userData.lastName].filter(Boolean).join(" ") ||
					userData.firstName ||
					"Valued Member";
				const updatedUser = { ...userData, name: displayName };
				persistLegacySession(currentSession.token, updatedUser);
				return updatedUser;
			}

			if (authType === "shopify") {
				const session = readCustomerSession();
				if (!session?.accessToken || !session.expiresAt) {
					logout();
					return null;
				}
				if (new Date(session.expiresAt).getTime() <= Date.now()) {
					logout();
					return null;
				}
				const customer = await customerService.getCustomer(session.accessToken);
				const updatedUser = getCustomerProfile(customer);
				setUser(updatedUser);
				persistCustomerSession({ ...session, user: updatedUser });
				return updatedUser;
			}
			return null;
		} catch (error) {
			console.error("Session verification failed:", error);
			if (authType === "shopify") {
				clearCustomerSession();
				setAuthType(null);
				setToken(null);
				setUser(null);
			} else if (error?.response?.status === 401) {
				persistLegacySession(null, null);
			}
			return null;
		} finally {
			setLoading(false);
		}
	}, [authType, logout, persistLegacySession]);

	useEffect(() => {
		if (authType) {
			refreshUser();
		} else {
			setLoading(false);
		}

		const handleUnauthorized = () => {
			if (authType === "legacy") persistLegacySession(null, null);
		};
		window.addEventListener("avyora:unauthorized", handleUnauthorized);
		return () => {
			window.removeEventListener("avyora:unauthorized", handleUnauthorized);
		};
	}, [authType, persistLegacySession, refreshUser]);

	const login = useCallback(
		async (email, password) => {
			const credentials = await customerService.login(
				email.trim().toLowerCase(),
				password,
			);
			const customer = await customerService.getCustomer(
				credentials.accessToken,
			);
			const customerUser = getCustomerProfile(customer);
			persistShopifySession(
				credentials.accessToken,
				credentials.expiresAt,
				customerUser,
			);
			return {
				success: true,
				user: customerUser,
				token: credentials.accessToken,
				message: "Login successful",
			};
		},
		[persistShopifySession],
	);

	const loginLegacy = useCallback(
		async (email, password) => {
			try {
				const response = await authApi.login({
					email: email.trim().toLowerCase(),
					password,
				});
				const { token: jwtToken, data: userData, message } = response.data;
				if (!jwtToken || !userData) {
					throw new Error("The staff account service returned an invalid session.");
				}
				const displayName =
					[userData.firstName, userData.lastName].filter(Boolean).join(" ") ||
					userData.firstName ||
					email.split("@")[0];
				const staffUser = { ...userData, name: displayName };
				persistLegacySession(jwtToken, staffUser);
				return { success: true, user: staffUser, token: jwtToken, message };
			} catch (error) {
				throw new Error(
					error.response?.data?.message ||
						error.response?.data?.error ||
						error.message ||
						"Unable to sign in. Please verify your credentials and try again.",
				);
			}
		},
		[persistLegacySession],
	);

	const register = useCallback(
		async ({
			name,
			firstName,
			lastName,
			email,
			phone,
			password,
			acceptsMarketing = false,
		}) => {
			const nameParts = name?.trim().split(/\s+/) || [];
			const resolvedFirstName = firstName || nameParts[0] || "";
			const resolvedLastName = lastName || nameParts.slice(1).join(" ");
			const phoneDigits = phone?.replace(/\D/g, "") || "";
			const formattedPhone =
				phone?.trim().startsWith("+")
					? `+${phone.replace(/\D/g, "")}`
					: phoneDigits.length === 10
						? `+91${phoneDigits}`
						: undefined;
			const customer = await customerService.register({
				firstName: resolvedFirstName,
				...(resolvedLastName ? { lastName: resolvedLastName } : {}),
				email: email.trim().toLowerCase(),
				password,
				...(formattedPhone ? { phone: formattedPhone } : {}),
				acceptsMarketing,
			});
			const loginResult = await login(email, password);
			return {
				success: true,
				message: "Registration successful",
				user: loginResult.user || customer,
			};
		},
		[login],
	);

	const recoverPassword = useCallback((email) => {
		return customerService.recover(email.trim().toLowerCase());
	}, []);

	const isAuthenticated = Boolean(user && token);
	const isAdmin = Boolean(
		authType === "legacy" &&
			user &&
			String(user.role || "").trim().toLowerCase() === "admin",
	);

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				authType,
				shopifyCustomerAccessToken:
					authType === "shopify" ? token : null,
				loading,
				isAuthenticated,
				isAdmin,
				login,
				loginLegacy,
				register,
				recoverPassword,
				logout,
				refreshUser,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}
