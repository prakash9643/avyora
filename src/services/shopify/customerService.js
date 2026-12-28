import { shopifyRequest } from "./client";

const CUSTOMER_PROFILE_QUERY = `#graphql
	query StorefrontCustomer {
		customer {
			id
			firstName
			lastName
			displayName
			email
			phone
			acceptsMarketing
			defaultAddress {
				address1
				address2
				city
				province
				zip
				country
			}
		}
	}`;

const CUSTOMER_LOGIN = `#graphql
	mutation StorefrontCustomerLogin($input: CustomerAccessTokenCreateInput!) {
		customerAccessTokenCreate(input: $input) {
			customerAccessToken {
				accessToken
				expiresAt
			}
			customerUserErrors { code field message }
		}
	}`;

const CUSTOMER_TOKEN_RENEW = `#graphql
	mutation StorefrontCustomerTokenRenew($customerAccessToken: String!) {
		customerAccessTokenRenew(customerAccessToken: $customerAccessToken) {
			customerAccessToken {
				accessToken
				expiresAt
			}
			userErrors { field message }
		}
	}`;

const CUSTOMER_TOKEN_DELETE = `#graphql
	mutation StorefrontCustomerTokenDelete($customerAccessToken: String!) {
		customerAccessTokenDelete(customerAccessToken: $customerAccessToken) {
			deletedAccessToken
			userErrors { field message }
		}
	}`;

const CUSTOMER_CREATE = `#graphql
	mutation StorefrontCustomerCreate($input: CustomerCreateInput!) {
		customerCreate(input: $input) {
			customer { id firstName lastName email phone displayName }
			customerUserErrors { code field message }
		}
	}`;

const CUSTOMER_RECOVER = `#graphql
	mutation StorefrontCustomerRecover($email: String!) {
		customerRecover(email: $email) {
			customerUserErrors { code field message }
		}
	}`;

const CUSTOMER_ORDERS = `#graphql
	query StorefrontCustomerOrders($first: Int!, $after: String) {
		customer {
			orders(first: $first, after: $after, reverse: true) {
				nodes {
					id
					name
					orderNumber
					createdAt
					financialStatus
					fulfillmentStatus
					canceledAt
					customerUrl: statusUrl
					currentTotalPrice { amount currencyCode }
					currentSubtotalPrice { amount currencyCode }
					currentTotalShippingPrice { amount currencyCode }
					shippingAddress {
						name
						address1
						address2
						city
						province
						zip
						country
						phone
					}
					lineItems(first: 50) {
						nodes {
							title
							quantity
							discountedTotalPrice { amount currencyCode }
							variant {
								image { url altText }
							}
						}
					}
				}
				pageInfo { hasNextPage endCursor }
			}
		}
	}`;

function getCustomerErrors(payload) {
	return payload?.customerUserErrors || payload?.userErrors || [];
}

function assertNoErrors(payload, action) {
	const errors = getCustomerErrors(payload);
	if (errors.length) {
		const error = new Error(
			errors.map((item) => item.message).filter(Boolean).join("; ") ||
				`Shopify could not ${action}.`,
		);
		error.code = errors[0]?.code;
		throw error;
	}
	return payload;
}

export const customerService = {
	login: async (email, password) => {
		const data = await shopifyRequest(CUSTOMER_LOGIN, {
			input: { email, password },
		});
		const payload = assertNoErrors(
			data.customerAccessTokenCreate,
			"sign in with those details",
		);
		if (!payload.customerAccessToken) {
			throw new Error("Shopify did not return a customer access token.");
		}
		return payload.customerAccessToken;
	},

	getCustomer: async (accessToken) => {
		const data = await shopifyRequest(
			CUSTOMER_PROFILE_QUERY,
			{},
			{ customerAccessToken: accessToken },
		);
		if (!data.customer) {
			throw new Error("Shopify customer session is no longer valid.");
		}
		return data.customer;
	},

	renewAccessToken: async (accessToken) => {
		const data = await shopifyRequest(CUSTOMER_TOKEN_RENEW, {
			customerAccessToken: accessToken,
		});
		const payload = assertNoErrors(
			data.customerAccessTokenRenew,
			"renew the customer session",
		);
		if (!payload.customerAccessToken) {
			throw new Error("Shopify did not renew the customer session.");
		}
		return payload.customerAccessToken;
	},

	logout: async (accessToken) => {
		const data = await shopifyRequest(CUSTOMER_TOKEN_DELETE, {
			customerAccessToken: accessToken,
		});
		assertNoErrors(data.customerAccessTokenDelete, "sign out");
	},

	register: async (input) => {
		const data = await shopifyRequest(CUSTOMER_CREATE, { input });
		const payload = assertNoErrors(data.customerCreate, "create the account");
		if (!payload.customer) {
			throw new Error("Shopify did not return the new customer account.");
		}
		return payload.customer;
	},

	recover: async (email) => {
		const data = await shopifyRequest(CUSTOMER_RECOVER, { email });
		assertNoErrors(data.customerRecover, "request a password reset");
	},

	getOrders: async (accessToken) => {
		const orders = [];
		let after = null;
		let hasNextPage = true;
		while (hasNextPage) {
			const data = await shopifyRequest(
				CUSTOMER_ORDERS,
				{ first: 50, after },
				{ customerAccessToken: accessToken },
			);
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
};

