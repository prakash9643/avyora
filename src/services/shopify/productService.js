import { shopifyRequest } from "./client";

const PRODUCTS_QUERY = `#graphql
	query StorefrontProducts($first: Int!, $after: String) {
		products(first: $first, after: $after, sortKey: CREATED_AT, reverse: true) {
			nodes {
				id
				handle
				title
				publishedAt
				description
				descriptionHtml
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
				options {
					name
					optionValues {
						name
					}
				}
				collections(first: 20) {
					nodes {
						id
						handle
						title
					}
				}
				variants(first: 20) {
					nodes {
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
					}
					pageInfo {
						hasNextPage
						endCursor
					}
				}
			}
			pageInfo {
				hasNextPage
				endCursor
			}
		}
	}
`;

const COLLECTIONS_QUERY = `#graphql
	query StorefrontCollections($first: Int!, $after: String) {
		collections(first: $first, after: $after) {
			nodes {
				id
				handle
				title
				description
			}
			pageInfo {
				hasNextPage
				endCursor
			}
		}
	}
`;

const PRODUCT_VARIANTS_QUERY = `#graphql
	query StorefrontProductVariants($id: ID!, $first: Int!, $after: String) {
		node(id: $id) {
			... on Product {
				variants(first: $first, after: $after) {
					nodes {
						id
						title
						sku
						availableForSale
						price { amount currencyCode }
						compareAtPrice { amount currencyCode }
						selectedOptions { name value }
					}
					pageInfo { hasNextPage endCursor }
				}
			}
		}
	}`;

const COMPLEMENTARY_RECOMMENDATIONS_QUERY = `#graphql
	query StorefrontComplementaryRecommendations($productId: ID!) {
		productRecommendations(productId: $productId, intent: COMPLEMENTARY) {
			id
			handle
			title
			productType
			vendor
			tags
			availableForSale
			featuredImage {
				url
				altText
			}
			variants(first: 20) {
				nodes {
					id
					title
					sku
					availableForSale
					price { amount currencyCode }
					compareAtPrice { amount currencyCode }
					selectedOptions { name value }
				}
			}
		}
	}`;

async function fetchAllPages(query, field, first = 100) {
	const nodes = [];
	let after = null;
	let hasNextPage = true;

	while (hasNextPage) {
		const data = await shopifyRequest(query, { first, after });
		const connection = data[field];
		nodes.push(...connection.nodes);
		hasNextPage = connection.pageInfo.hasNextPage;
		after = connection.pageInfo.endCursor;
	}

	return nodes;
}

async function fetchAllProducts() {
	const products = await fetchAllPages(PRODUCTS_QUERY, "products", 20);
	for (const product of products) {
		let after = product.variants.pageInfo.endCursor;
		while (product.variants.pageInfo.hasNextPage) {
			const data = await shopifyRequest(PRODUCT_VARIANTS_QUERY, {
				id: product.id,
				first: 100,
				after,
			});
			const variantConnection = data.node?.variants;
			if (!variantConnection) {
				throw new Error(`Shopify did not return variants for "${product.title}".`);
			}
			product.variants.nodes.push(...variantConnection.nodes);
			product.variants.pageInfo = variantConnection.pageInfo;
			after = variantConnection.pageInfo.endCursor;
		}
	}
	return products;
}

let productsRequest;
let collectionsRequest;
let productsLoadedAt = 0;
let collectionsLoadedAt = 0;
const recommendationRequests = new Map();
const CACHE_DURATION_MS = 60 * 1000;

export const productService = {
	getProducts: async ({ force = false } = {}) => {
		if (
			!force &&
			productsRequest &&
			(!productsLoadedAt || Date.now() - productsLoadedAt < CACHE_DURATION_MS)
		) {
			return productsRequest;
		}
		productsLoadedAt = 0;
		productsRequest = fetchAllProducts()
			.then((products) => {
				productsLoadedAt = Date.now();
				return products;
			})
			.catch((error) => {
				productsRequest = null;
				productsLoadedAt = 0;
				throw error;
			});
		return productsRequest;
	},

	getProductByHandle: async (handle) => {
		const products = await productService.getProducts();
		return products.find((product) => product.handle === handle) || null;
	},

	getComplementaryRecommendations: async (productId) => {
		if (!productId) return [];

		const cached = recommendationRequests.get(productId);
		if (
			cached &&
			(!cached.loadedAt || Date.now() - cached.loadedAt < CACHE_DURATION_MS)
		) {
			return cached.promise;
		}

		const request = { promise: null, loadedAt: 0 };
		request.promise = shopifyRequest(COMPLEMENTARY_RECOMMENDATIONS_QUERY, {
			productId,
		})
			.then((data) => {
				request.loadedAt = Date.now();
				return Array.isArray(data.productRecommendations)
					? data.productRecommendations
					: [];
			})
			.catch((error) => {
				if (recommendationRequests.get(productId) === request) {
					recommendationRequests.delete(productId);
				}
				throw error;
			});
		recommendationRequests.set(productId, request);
		return request.promise;
	},

	getCollections: async ({ force = false } = {}) => {
		if (
			!force &&
			collectionsRequest &&
			(!collectionsLoadedAt ||
				Date.now() - collectionsLoadedAt < CACHE_DURATION_MS)
		) {
			return collectionsRequest;
		}
		collectionsLoadedAt = 0;
		collectionsRequest = fetchAllPages(COLLECTIONS_QUERY, "collections")
			.then((collections) => {
				collectionsLoadedAt = Date.now();
				return collections;
			})
			.catch((error) => {
				collectionsRequest = null;
				collectionsLoadedAt = 0;
				throw error;
			});
		return collectionsRequest;
	},
};

export default productService;

