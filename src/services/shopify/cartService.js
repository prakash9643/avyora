import { shopifyRequest } from "./client";

const CART_FIELDS = `cart {
	id
	checkoutUrl
	cost {
		subtotalAmount {
			amount
			currencyCode
		}
		totalAmount {
			amount
			currencyCode
		}
		totalTaxAmount {
			amount
			currencyCode
		}
	}
	discountCodes {
		code
		applicable
	}
	lines(first: 100) {
		nodes {
			id
			quantity
			cost {
				totalAmount {
					amount
					currencyCode
				}
			}
			merchandise {
				... on ProductVariant {
					id
					title
					sku
					availableForSale
					price {
						amount
						currencyCode
					}
					compareAtPrice {
						amount
						currencyCode
					}
					selectedOptions {
						name
						value
					}
					image {
						url
						altText
					}
					product {
						id
						handle
						title
						description
						productType
						vendor
						tags
						availableForSale
						featuredImage {
							url
							altText
						}
						images(first: 10) {
							nodes {
								url
								altText
							}
						}
						collections(first: 20) {
							nodes {
								id
								handle
								title
							}
						}
					}
				}
			}
		}
	}
}`;

const CART_QUERY = `#graphql
	query StorefrontCart($id: ID!) {
		cart(id: $id) {
			id
			checkoutUrl
			cost {
				subtotalAmount { amount currencyCode }
				totalAmount { amount currencyCode }
				totalTaxAmount { amount currencyCode }
			}
			discountCodes { code applicable }
			lines(first: 100) {
				nodes {
					id
					quantity
					cost { totalAmount { amount currencyCode } }
					merchandise {
						... on ProductVariant {
							id
							title
							sku
							availableForSale
							price { amount currencyCode }
							compareAtPrice { amount currencyCode }
							selectedOptions { name value }
							image { url altText }
							product {
								id
								handle
								title
								description
								productType
								vendor
								tags
								availableForSale
								featuredImage { url altText }
								images(first: 10) { nodes { url altText } }
								collections(first: 20) { nodes { id handle title } }
							}
						}
					}
				}
			}
		}
	}`;

const CART_CREATE = `#graphql
	mutation StorefrontCartCreate($input: CartInput!) {
		cartCreate(input: $input) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

const CART_LINES_ADD = `#graphql
	mutation StorefrontCartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
		cartLinesAdd(cartId: $cartId, lines: $lines) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

const CART_LINES_UPDATE = `#graphql
	mutation StorefrontCartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
		cartLinesUpdate(cartId: $cartId, lines: $lines) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

const CART_LINES_REMOVE = `#graphql
	mutation StorefrontCartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
		cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

const CART_BUYER_IDENTITY_UPDATE = `#graphql
	mutation StorefrontCartBuyerIdentityUpdate(
		$cartId: ID!
		$buyerIdentity: CartBuyerIdentityInput!
	) {
		cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

const CART_DISCOUNT_CODES_UPDATE = `#graphql
	mutation StorefrontCartDiscountCodesUpdate(
		$cartId: ID!
		$discountCodes: [String!]!
	) {
		cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

const CART_ATTRIBUTES_UPDATE = `#graphql
	mutation StorefrontCartAttributesUpdate(
		$cartId: ID!
		$attributes: [AttributeInput!]!
	) {
		cartAttributesUpdate(cartId: $cartId, attributes: $attributes) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

const CART_DELIVERY_ADDRESSES_REPLACE = `#graphql
	mutation StorefrontCartDeliveryAddressesReplace(
		$cartId: ID!
		$addresses: [CartSelectableAddressInput!]!
	) {
		cartDeliveryAddressesReplace(cartId: $cartId, addresses: $addresses) {
			${CART_FIELDS}
			userErrors { code field message }
		}
	}`;

function ensureNoUserErrors(payload, operation) {
	const errors = payload?.userErrors || [];
	if (errors.length) {
		throw new Error(
			errors.map((error) => error.message).filter(Boolean).join("; ") ||
				`Shopify could not ${operation}.`,
		);
	}
	if (!payload?.cart) {
		throw new Error(`Shopify did not return a cart after attempting to ${operation}.`);
	}
	return payload.cart;
}

export const cartService = {
	getCart: async (cartId) => {
		const data = await shopifyRequest(CART_QUERY, { id: cartId });
		return data.cart;
	},

	createCart: async (lines = [], buyerIdentity = undefined) => {
		const data = await shopifyRequest(CART_CREATE, {
			input: {
				...(lines.length ? { lines } : {}),
				...(buyerIdentity ? { buyerIdentity } : {}),
			},
		});
		return ensureNoUserErrors(data.cartCreate, "create the cart");
	},

	addLines: async (cartId, lines) => {
		const data = await shopifyRequest(CART_LINES_ADD, { cartId, lines });
		return ensureNoUserErrors(data.cartLinesAdd, "add items to the cart");
	},

	updateLines: async (cartId, lines) => {
		const data = await shopifyRequest(CART_LINES_UPDATE, { cartId, lines });
		return ensureNoUserErrors(data.cartLinesUpdate, "update the cart");
	},

	removeLines: async (cartId, lineIds) => {
		const data = await shopifyRequest(CART_LINES_REMOVE, { cartId, lineIds });
		return ensureNoUserErrors(data.cartLinesRemove, "remove items from the cart");
	},

	updateBuyerIdentity: async (cartId, buyerIdentity) => {
		const data = await shopifyRequest(CART_BUYER_IDENTITY_UPDATE, {
			cartId,
			buyerIdentity,
		});
		return ensureNoUserErrors(
			data.cartBuyerIdentityUpdate,
			"update the cart buyer details",
		);
	},

	updateDiscountCodes: async (cartId, discountCodes) => {
		const data = await shopifyRequest(CART_DISCOUNT_CODES_UPDATE, {
			cartId,
			discountCodes,
		});
		return ensureNoUserErrors(
			data.cartDiscountCodesUpdate,
			"apply the discount code",
		);
	},

	updateAttributes: async (cartId, attributes) => {
		const data = await shopifyRequest(CART_ATTRIBUTES_UPDATE, {
			cartId,
			attributes,
		});
		return ensureNoUserErrors(
			data.cartAttributesUpdate,
			"save the cart instructions",
		);
	},

	setDeliveryAddress: async (cartId, deliveryAddress) => {
		const data = await shopifyRequest(CART_DELIVERY_ADDRESSES_REPLACE, {
			cartId,
			addresses: [
				{
					selected: true,
					oneTimeUse: true,
					address: { deliveryAddress },
				},
			],
		});
		return ensureNoUserErrors(
			data.cartDeliveryAddressesReplace,
			"save the delivery address",
		);
	},
};

