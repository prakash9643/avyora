import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi } from "../services/api";
import {
	customerAccountService,
	clearCustomerAccountSession,
	persistCustomerAccountSession,
	readCustomerAccountSession,
} from "../services/shopify/customerAccountService";
import {
	saveEncryptedItem,
	getEncryptedItem,
	removeEncryptedItem,
	AUTH_STORAGE_KEY,
} from "../utils/storage";

export const AuthContext = createContext(null);

function removeLegacyShopifyCustomerSession() {
	try {
		sessionStorage.removeItem("avyora_shopify_customer_session");
	} catch (error) {
		console.error("Could not remove the old Shopify customer session:", error);
	}
}

removeLegacyShopifyCustomerSession();

export function AuthProvider({ children }) {
	const initialLegacySession = getEncryptedItem(AUTH_STORAGE_KEY);
	const initialCustomerSession = readCustomerAccountSession();
	const initialSession =
		initialLegacySession?.token
			? { type: "legacy", ...initialLegacySession }
			: initialCustomerSession?.accessToken
				? {
						type: "customer-account",
						token: initialCustomerSession.accessToken,
						user: initialCustomerSession.user,
					}
				: { type: null, token: null, user: null };

	const [authType, setAuthType] = useState(initialSession.type);
	const [user, setUser] = useState(initialSession.user || null);
	const [token, setToken] = useState(initialSession.token || null);
	const [customerAccountSession, setCustomerAccountSession] = useState(
		initialCustomerSession,
	);
	const [loading, setLoading] = useState(true);

	const persistLegacySession = useCallback((newToken, newUser) => {
		setAuthType(newToken ? "legacy" : null);
		setToken(newToken);
		setUser(newUser);
		setCustomerAccountSession(null);
		clearCustomerAccountSession();
		if (newToken && newUser) {
			saveEncryptedItem(AUTH_STORAGE_KEY, { token: newToken, user: newUser });
		} else {
			removeEncryptedItem(AUTH_STORAGE_KEY);
		}
	}, []);

	const persistCustomerSession = useCallback((session) => {
		setAuthType("customer-account");
		setToken(session.accessToken);
		setUser(session.user);
		setCustomerAccountSession(session);
		removeEncryptedItem(AUTH_STORAGE_KEY);
		persistCustomerAccountSession(session);
	}, []);

	const logout = useCallback(() => {
		if (authType === "customer-account" && token) {
			const session = readCustomerAccountSession();
			clearCustomerAccountSession();
			setCustomerAccountSession(null);
			setAuthType(null);
			setToken(null);
			setUser(null);
			customerAccountService.logout(session).catch((error) => {
				console.error("Shopify customer account sign-out failed:", error);
			});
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

			if (authType === "customer-account") {
				let session = readCustomerAccountSession();
				if (!session?.accessToken || !session.expiresAt) {
					clearCustomerAccountSession();
					setCustomerAccountSession(null);
					setAuthType(null);
					setToken(null);
					setUser(null);
					return null;
				}
				if (new Date(session.expiresAt).getTime() <= Date.now()) {
					session = await customerAccountService.renewSession(session);
				}
				const { customer: updatedUser, session: refreshedSession } =
					await customerAccountService.getCustomer(session);
				session = { ...refreshedSession, user: updatedUser };
				setCustomerAccountSession(session);
				setUser(updatedUser);
				persistCustomerAccountSession(session);
				setToken(session.accessToken);
				return updatedUser;
			}
			return null;
		} catch (error) {
			console.error("Session verification failed:", error);
			if (authType === "customer-account") {
				clearCustomerAccountSession();
				setCustomerAccountSession(null);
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
	}, [authType, persistLegacySession]);

	useEffect(() => {
		if (authType) {
			refreshUser();
		} else {
			setLoading(false);
		}

		const handleUnauthorized = () => {
			if (authType === "legacy") persistLegacySession(null, null);
		};
		const handleCustomerAccountUnauthorized = () => {
			clearCustomerAccountSession();
			setCustomerAccountSession(null);
			setAuthType(null);
			setToken(null);
			setUser(null);
		};
		window.addEventListener("avyora:unauthorized", handleUnauthorized);
		window.addEventListener(
			"avyora:customer-account-unauthorized",
			handleCustomerAccountUnauthorized,
		);
		return () => {
			window.removeEventListener("avyora:unauthorized", handleUnauthorized);
			window.removeEventListener(
				"avyora:customer-account-unauthorized",
				handleCustomerAccountUnauthorized,
			);
		};
	}, [authType, persistLegacySession, refreshUser]);

	const login = useCallback(
		(email, returnTo = "/") =>
			customerAccountService.startAuthentication({
				email: email.trim().toLowerCase(),
				returnTo,
			}),
		[],
	);

	const completeCustomerLogin = useCallback(
		async (search) => {
			const result = await customerAccountService.completeAuthentication(search);
			persistCustomerSession(result.session);
			return result.returnTo;
		},
		[persistCustomerSession],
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
		async ({ email, returnTo = "/orders" }) => {
			await customerAccountService.startAuthentication({
				email: email.trim().toLowerCase(),
				returnTo,
			});
		},
		[],
	);

	const recoverPassword = useCallback(
		(email) => login(email, "/orders"),
		[login],
	);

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
				customerAccountSession:
					authType === "customer-account" ? customerAccountSession : null,
				loading,
				isAuthenticated,
				isAdmin,
				login,
				loginLegacy,
				register,
				recoverPassword,
				completeCustomerLogin,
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
