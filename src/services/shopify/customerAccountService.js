const SESSION_STORAGE_KEY = "avyora_customer_account_session";
const OAUTH_STORAGE_KEY = "avyora_customer_account_oauth";

const CUSTOMER_QUERY = `#graphql
	query CustomerAccountProfile {
		customer {
			id
			firstName
			lastName
			displayName
			emailAddress { emailAddress }
			phoneNumber { phoneNumber }
			defaultAddress {
				address1
				address2
				city
				province
				zip
				country
				phoneNumber
			}
		}
	}`;

const CUSTOMER_ORDERS_QUERY = `#graphql
	query CustomerAccountOrders($first: Int!, $after: String) {
		customer {
			orders(first: $first, after: $after, reverse: true) {
				nodes {
					id
					name
					orderNumber: number
					createdAt
					financialStatus
					fulfillmentStatus
					canceledAt: cancelledAt
					customerUrl: statusPageUrl
					currentTotalPrice: totalPrice { amount currencyCode }
					currentSubtotalPrice: subtotal { amount currencyCode }
					currentTotalShippingPrice: totalShipping { amount currencyCode }
					shippingAddress {
						name
						address1
						address2
						city
						province
						zip
						country
						phone: phoneNumber
					}
					lineItems(first: 50) {
						nodes {
							title: name
							quantity
							discountedTotalPrice: currentTotalPrice { amount currencyCode }
							image { url altText }
						}
					}
				}
				pageInfo { hasNextPage endCursor }
			}
		}
	}`;

function getConfig() {
	const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN?.trim();
	const clientId = import.meta.env.VITE_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID?.trim();
	const redirectUri =
		import.meta.env.VITE_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI?.trim();
	const normalizedDomain = domain
		?.replace(/^https?:\/\//i, "")
		.replace(/\/+$/, "");

	if (!normalizedDomain || !/^[a-z0-9-]+\.myshopify\.com$/i.test(normalizedDomain)) {
		throw new Error(
			"Customer accounts require VITE_SHOPIFY_STORE_DOMAIN to be the permanent *.myshopify.com hostname.",
		);
	}
	if (!clientId) {
		throw new Error(
			"Customer sign-in is not configured. Set VITE_SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID.",
		);
	}
	if (!redirectUri) {
		throw new Error(
			"Set VITE_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI to the exact registered HTTPS callback URL.",
		);
	}
	let parsedRedirectUri;
	try {
		parsedRedirectUri = new URL(redirectUri);
	} catch {
		throw new Error("VITE_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI must be a valid URL.");
	}
	if (
		parsedRedirectUri.protocol !== "https:" ||
		parsedRedirectUri.pathname !== "/account/callback" ||
		parsedRedirectUri.search ||
		parsedRedirectUri.hash ||
		parsedRedirectUri.username ||
		parsedRedirectUri.password
	) {
		throw new Error(
			"VITE_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI must be an HTTPS URL ending exactly in /account/callback.",
		);
	}
	if (
		parsedRedirectUri.origin !== window.location.origin ||
		redirectUri !== `${window.location.origin}/account/callback`
	) {
		throw new Error(
			"VITE_SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI must exactly match this storefront's origin and /account/callback path. Use the registered HTTPS ngrok origin locally.",
		);
	}
	return {
		domain: normalizedDomain,
		clientId,
		redirectUri,
	};
}

function randomBase64Url(byteLength = 32) {
	const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
	let binary = "";
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function createCodeChallenge(verifier) {
	const digest = await crypto.subtle.digest(
		"SHA-256",
		new TextEncoder().encode(verifier),
	);
	let binary = "";
	for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
	return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function safeReturnTo(value) {
	return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function validateShopifyEndpoint(endpoint) {
	const url = new URL(endpoint);
	if (
		url.protocol !== "https:" ||
		!(url.hostname === "shopify.com" || url.hostname.endsWith(".shopify.com"))
	) {
		throw new Error("Shopify returned an invalid customer account endpoint.");
	}
	return url.toString();
}

async function discover() {
	const { domain } = getConfig();
	const response = await fetch(`https://${domain}/.well-known/openid-configuration`);
	if (!response.ok) {
		throw new Error(`Shopify account discovery failed with HTTP ${response.status}.`);
	}
	const configuration = await response.json();
	if (
		!configuration.authorization_endpoint ||
		!configuration.token_endpoint ||
		!configuration.end_session_endpoint ||
		!configuration.issuer ||
		!configuration.jwks_uri
	) {
		throw new Error("Shopify returned incomplete customer account configuration.");
	}
	configuration.authorization_endpoint = validateShopifyEndpoint(
		configuration.authorization_endpoint,
	);
	configuration.token_endpoint = validateShopifyEndpoint(
		configuration.token_endpoint,
	);
	configuration.end_session_endpoint = validateShopifyEndpoint(
		configuration.end_session_endpoint,
	);
	configuration.jwks_uri = validateShopifyEndpoint(configuration.jwks_uri);
	return configuration;
}

async function requestToken(endpoint, params) {
	const response = await fetch(endpoint, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams(params),
	});
	const result = await response.json();
	if (!response.ok) {
		throw new Error(
			result.error_description ||
				result.error ||
				`Shopify account authentication failed with HTTP ${response.status}.`,
		);
	}
	if (!result.access_token || !result.expires_in) {
		throw new Error("Shopify did not return a valid customer account session.");
	}
	return result;
}

function storeSession(tokenResponse, previousSession = {}) {
	return {
		...previousSession,
		accessToken: tokenResponse.access_token,
		refreshToken: tokenResponse.refresh_token || previousSession.refreshToken,
		idToken: tokenResponse.id_token || previousSession.idToken,
		expiresAt: Date.now() + Number(tokenResponse.expires_in) * 1000,
	};
}

function decodeBase64Url(value) {
	const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
	return atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
}

async function validateIdToken(token, expected) {
	const parts = token.split(".");
	if (parts.length !== 3) {
		throw new Error("Shopify returned a malformed customer sign-in token.");
	}
	const header = JSON.parse(decodeBase64Url(parts[0]));
	const claims = JSON.parse(
		new TextDecoder().decode(
			Uint8Array.from(decodeBase64Url(parts[1]), (character) =>
				character.charCodeAt(0),
			),
		),
	);
	if (
		header.alg !== "RS256" ||
		claims.nonce !== expected.nonce ||
		!(claims.aud === expected.clientId ||
			(Array.isArray(claims.aud) && claims.aud.includes(expected.clientId))) ||
		claims.iss !== expected.issuer ||
		!Number.isFinite(Number(claims.exp)) ||
		Number(claims.exp) <= Date.now() / 1000
	) {
		throw new Error("Shopify returned an invalid customer sign-in token.");
	}

	const response = await fetch(expected.jwksUri);
	if (!response.ok) {
		throw new Error(`Shopify signing-key lookup failed with HTTP ${response.status}.`);
	}
	const { keys } = await response.json();
	const jwk = keys?.find((key) => key.kid === header.kid && key.kty === "RSA");
	if (!jwk) {
		throw new Error("Shopify's customer sign-in token key was not found.");
	}
	const publicKey = await crypto.subtle.importKey(
		"jwk",
		jwk,
		{ name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
		false,
		["verify"],
	);
	const signature = Uint8Array.from(decodeBase64Url(parts[2]), (character) =>
		character.charCodeAt(0),
	);
	const signedContent = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
	if (
		!(await crypto.subtle.verify(
			"RSASSA-PKCS1-v1_5",
			publicKey,
			signature,
			signedContent,
		))
	) {
		throw new Error("Shopify customer sign-in token signature is invalid.");
	}
}

async function accountRequest(session, query, variables = {}) {
	const { domain } = getConfig();
	const configuration = await fetch(
		`https://${domain}/.well-known/customer-account-api`,
	);
	if (!configuration.ok) {
		throw new Error(
			`Shopify customer API discovery failed with HTTP ${configuration.status}.`,
		);
	}
	const { graphql_api: endpoint } = await configuration.json();
	const apiEndpoint = validateShopifyEndpoint(endpoint);
	const response = await fetch(apiEndpoint, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${session.accessToken}`,
		},
		body: JSON.stringify({ query, variables }),
	});
	const result = await response.json();
	if (!response.ok) {
		throw new Error(`Shopify customer API failed with HTTP ${response.status}.`);
	}
	if (result.errors?.length) {
		throw new Error(
			result.errors.map((error) => error.message).filter(Boolean).join("; ") ||
				"Shopify returned a customer API error.",
		);
	}
	if (!result.data) {
		throw new Error("Shopify returned an empty customer API response.");
	}
	return result.data;
}

export const customerAccountService = {
	startAuthentication: async ({ email, returnTo = "/" } = {}) => {
		const config = getConfig();
		const configuration = await discover();
		const verifier = randomBase64Url(48);
		const challenge = await createCodeChallenge(verifier);
		const state = randomBase64Url();
		const nonce = randomBase64Url();

		sessionStorage.setItem(
			OAUTH_STORAGE_KEY,
			JSON.stringify({
				verifier,
				state,
				nonce,
				returnTo: safeReturnTo(returnTo),
			}),
		);

		const authorizationUrl = new URL(configuration.authorization_endpoint);
		authorizationUrl.searchParams.set("scope", "openid email customer-account-api:full");
		authorizationUrl.searchParams.set("client_id", config.clientId);
		authorizationUrl.searchParams.set("response_type", "code");
		authorizationUrl.searchParams.set("redirect_uri", config.redirectUri);
		authorizationUrl.searchParams.set("state", state);
		authorizationUrl.searchParams.set("nonce", nonce);
		authorizationUrl.searchParams.set("code_challenge", challenge);
		authorizationUrl.searchParams.set("code_challenge_method", "S256");
		authorizationUrl.searchParams.set("prompt", "login");
		if (email?.trim()) authorizationUrl.searchParams.set("login_hint", email.trim());
		window.location.assign(authorizationUrl.toString());
	},

	completeAuthentication: async (search) => {
		const params = new URLSearchParams(search);
		const pending = sessionStorage.getItem(OAUTH_STORAGE_KEY);
		sessionStorage.removeItem(OAUTH_STORAGE_KEY);
		if (!pending) {
			throw new Error("The Shopify sign-in session expired. Please try again.");
		}
		const { verifier, state, nonce, returnTo } = JSON.parse(pending);
		if (params.get("error")) {
			throw new Error(
				params.get("error_description") || "Shopify sign-in was not completed.",
			);
		}
		if (!params.get("code") || params.get("state") !== state) {
			throw new Error("Shopify returned an invalid sign-in response. Please try again.");
		}

		const config = getConfig();
		const configuration = await discover();
		if (params.get("iss") && params.get("iss") !== configuration.issuer) {
			throw new Error("Shopify returned an unexpected sign-in issuer.");
		}
		const tokenResponse = await requestToken(configuration.token_endpoint, {
			grant_type: "authorization_code",
			client_id: config.clientId,
			redirect_uri: config.redirectUri,
			code: params.get("code"),
			code_verifier: verifier,
		});
		if (!tokenResponse.id_token) {
			throw new Error("Shopify did not return a customer sign-in token.");
		}
		await validateIdToken(tokenResponse.id_token, {
			nonce,
			clientId: config.clientId,
			issuer: configuration.issuer,
			jwksUri: configuration.jwks_uri,
		});

		const session = storeSession(tokenResponse);
		const customer = await customerAccountService.getCustomer(session);
		return { session: { ...session, user: customer }, returnTo };
	},

	renewSession: async (session) => {
		if (!session.refreshToken) {
			throw new Error("Your Shopify customer session expired. Please sign in again.");
		}
		const { clientId } = getConfig();
		const configuration = await discover();
		const tokenResponse = await requestToken(configuration.token_endpoint, {
			grant_type: "refresh_token",
			client_id: clientId,
			refresh_token: session.refreshToken,
		});
		return storeSession(tokenResponse, session);
	},

	getCustomer: async (session) => {
		const data = await accountRequest(session, CUSTOMER_QUERY);
		const customer = data.customer;
		if (!customer) throw new Error("Shopify did not return the signed-in customer.");
		const address = customer.defaultAddress;
		return {
			...customer,
			email: customer.emailAddress?.emailAddress || "",
			phone: customer.phoneNumber?.phoneNumber || "",
			name:
				customer.displayName ||
				[customer.firstName, customer.lastName].filter(Boolean).join(" "),
			defaultAddress: address
				? { ...address, phone: address.phoneNumber }
				: null,
			shippingAddress: address
				? {
						addressLine1: address.address1,
						addressLine2: address.address2,
						city: address.city,
						state: address.province,
						pinCode: address.zip,
						country: address.country,
						phone: address.phoneNumber,
					}
				: null,
		};
	},

	getOrders: async (session) => {
		const orders = [];
		let after = null;
		let hasNextPage = true;
		while (hasNextPage) {
			const data = await accountRequest(session, CUSTOMER_ORDERS_QUERY, {
				first: 50,
				after,
			});
			const connection = data.customer?.orders;
			if (!connection) {
				throw new Error("Shopify did not return the customer order history.");
			}
			orders.push(...connection.nodes);
			hasNextPage = connection.pageInfo.hasNextPage;
			after = connection.pageInfo.endCursor;
		}
		return orders;
	},

	logout: async (session) => {
		const { clientId } = getConfig();
		const configuration = await discover();
		const logoutUrl = new URL(configuration.end_session_endpoint);
		logoutUrl.searchParams.set("client_id", clientId);
		logoutUrl.searchParams.set("post_logout_redirect_uri", window.location.origin);
		if (session?.idToken) {
			logoutUrl.searchParams.set("id_token_hint", session.idToken);
		}
		window.location.assign(logoutUrl.toString());
	},
};

export function readCustomerAccountSession() {
	try {
		const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
		return raw ? JSON.parse(raw) : null;
	} catch (error) {
		console.error("Could not read the Shopify customer account session:", error);
		return null;
	}
}

export function persistCustomerAccountSession(session) {
	sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearCustomerAccountSession() {
	sessionStorage.removeItem(SESSION_STORAGE_KEY);
}
