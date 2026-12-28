const DEFAULT_API_VERSION = "2026-10";
const REQUEST_TIMEOUT_MS = 15000;

export class ShopifyError extends Error {
	constructor(message, code = "SHOPIFY_ERROR") {
		super(message);
		this.name = "ShopifyError";
		this.code = code;
	}
}

function getShopifyConfig() {
	const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN?.trim();
	const accessToken = import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN?.trim();
	const apiVersion =
		import.meta.env.VITE_SHOPIFY_API_VERSION?.trim() || DEFAULT_API_VERSION;

	if (!domain || !accessToken) {
		throw new ShopifyError(
			"Shopify is not configured. Set VITE_SHOPIFY_STORE_DOMAIN and VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN.",
			"SHOPIFY_NOT_CONFIGURED",
		);
	}

	const normalizedDomain = domain
		.replace(/^https?:\/\//i, "")
		.replace(/\/+$/, "");
	if (!/^[a-z0-9.-]+$/i.test(normalizedDomain)) {
		throw new ShopifyError(
			"VITE_SHOPIFY_STORE_DOMAIN must be a hostname without a path.",
			"SHOPIFY_INVALID_DOMAIN",
		);
	}
	if (!/^\d{4}-\d{2}$/.test(apiVersion)) {
		throw new ShopifyError(
			"VITE_SHOPIFY_API_VERSION must use the YYYY-MM format.",
			"SHOPIFY_INVALID_API_VERSION",
		);
	}

	return { domain: normalizedDomain, accessToken, apiVersion };
}

export async function shopifyRequest(query, variables = {}, options = {}) {
	const config = getShopifyConfig();
	const controller = new AbortController();
	const timeoutId = window.setTimeout(
		() => controller.abort(),
		REQUEST_TIMEOUT_MS,
	);

	try {
		const response = await fetch(
			`https://${config.domain}/api/${config.apiVersion}/graphql.json`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"X-Shopify-Storefront-Access-Token": config.accessToken,
					...(options.customerAccessToken
						? {
								"Shopify-Storefront-Customer-Access-Token":
									options.customerAccessToken,
							}
						: {}),
				},
				body: JSON.stringify({ query, variables }),
				signal: controller.signal,
			},
		);

		if (!response.ok) {
			throw new ShopifyError(
				`Shopify request failed with HTTP ${response.status}.`,
				"SHOPIFY_HTTP_ERROR",
			);
		}

		const result = await response.json();
		if (result.errors?.length) {
			const message = result.errors
				.map((error) => error.message)
				.filter(Boolean)
				.join("; ");
			throw new ShopifyError(
				message || "Shopify returned a GraphQL error.",
				result.errors[0]?.extensions?.code || "SHOPIFY_GRAPHQL_ERROR",
			);
		}
		if (!result.data) {
			throw new ShopifyError(
				"Shopify returned an empty response.",
				"SHOPIFY_EMPTY_RESPONSE",
			);
		}

		return result.data;
	} catch (error) {
		if (error instanceof ShopifyError) throw error;
		if (error.name === "AbortError") {
			throw new ShopifyError(
				"Shopify did not respond in time. Please try again.",
				"SHOPIFY_TIMEOUT",
			);
		}
		throw new ShopifyError(
			"Unable to connect to Shopify. Check your connection and try again.",
			"SHOPIFY_NETWORK_ERROR",
		);
	} finally {
		window.clearTimeout(timeoutId);
	}
}

