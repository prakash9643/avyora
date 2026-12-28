import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { productService } from "../services/shopify/productService";
import { PRODUCTS as PRODUCT_DETAILS, CATEGORIES } from "../data/products";

export const ProductContext = createContext(null);

const FALLBACK_IMAGE =
	"https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k";

export function formatImageUrl(raw, fallback = FALLBACK_IMAGE) {
	if (!raw || typeof raw !== "string") return fallback;
	if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("/")) {
		return raw;
	}
	return `/${raw}`;
}

export function getProductImageUrl(item) {
	if (!item) return "";
	const raw =
		item.featuredImage?.url ||
		item.imageUrl ||
		item.images?.nodes?.[0]?.url ||
		(typeof item.images?.[0] === "string" ? item.images[0] : item.images?.[0]?.url) ||
		(typeof item.image === "string" ? item.image : item.image?.url);
	return raw ? formatImageUrl(raw, "") : "";
}

export function findStaticProduct(apiItem) {
	if (!apiItem) return null;
	const handle = String(apiItem.handle || apiItem.slug || apiItem.id || "").toLowerCase().trim();
	const title = String(apiItem.title || apiItem.name || "").toLowerCase().trim();
	const rawId = String(apiItem._id || "").toLowerCase();

	return (
		PRODUCT_DETAILS.find((product) => {
			const productId = String(product.id || "").toLowerCase();
			const productName = String(product.name || "").toLowerCase().trim();
			return (
				productId === handle ||
				productId === `avyora-${handle}` ||
				(handle && productId.endsWith(`-${handle}`)) ||
				(title && productName === title) ||
				(rawId && product._id === rawId)
			);
		}) || null
	);
}

function getCategoryKey(product) {
	const categorySource = [
		product.productType,
		...(product.tags || []),
		...(product.collections?.nodes || []).map((collection) => collection.handle),
	]
		.join(" ")
		.toLowerCase();

	if (/\b(capsule|capsules)\b/.test(categorySource)) return "capsules";
	if (/\b(drop|drops|tincture|tinctures)\b/.test(categorySource)) return "drops";
	if (/\b(juice|juices|tonic|tonics)\b/.test(categorySource)) return "juices";
	return "other";
}

function normalizeVariant(variant) {
	const price = Number(variant?.price?.amount);
	if (!variant?.id || !Number.isFinite(price)) return null;
	return {
		...variant,
		price,
		compareAtPrice: variant.compareAtPrice?.amount
			? Number(variant.compareAtPrice.amount)
			: null,
		currencyCode: variant.price?.currencyCode,
	};
}

export function normalizeProduct(shopifyProduct) {
	if (!shopifyProduct?.id || !shopifyProduct.handle) return null;

	const details = findStaticProduct(shopifyProduct) || {};
	const variants = (shopifyProduct.variants?.nodes || [])
		.map(normalizeVariant)
		.filter(Boolean);
	if (!variants.length) return null;
	const defaultVariant =
		variants.find((variant) => variant.availableForSale) || variants[0] || null;
	const shopifyImage = getProductImageUrl(shopifyProduct);
	const imageUrl = shopifyImage || details.imageUrl || "";
	const images = (shopifyProduct.images?.nodes || [])
		.map((image) => image.url)
		.filter(Boolean);
	if (!images.length && details.images?.length) {
		images.push(...details.images);
	}
	if (!images.length && imageUrl) images.push(imageUrl);

	return {
		...details,
		id: shopifyProduct.handle,
		slug: shopifyProduct.handle,
		shopifyId: shopifyProduct.id,
		publishedAt: shopifyProduct.publishedAt,
		legacyId: details.id || shopifyProduct.handle,
		name: shopifyProduct.title || details.name || "",
		title: shopifyProduct.title || details.name || "",
		description: shopifyProduct.description ?? details.description ?? "",
		imageUrl,
		images: images.length ? images : imageUrl ? [imageUrl] : [],
		category:
			(shopifyProduct.collections?.nodes || []).find((collection) =>
				collection.handle.toLowerCase().includes(getCategoryKey(shopifyProduct)),
			)?.title ||
			shopifyProduct.productType ||
			details.category ||
			"Botanical Blend",
		categoryKey: getCategoryKey(shopifyProduct),
		form: shopifyProduct.productType || details.form || "",
		price: defaultVariant?.price ?? null,
		originalPrice: defaultVariant?.compareAtPrice ?? null,
		currencyCode: defaultVariant?.currencyCode || "",
		variants,
		options: shopifyProduct.options || [],
		collections: shopifyProduct.collections?.nodes || [],
		defaultVariantId: defaultVariant?.id || null,
		availableForSale: Boolean(
			defaultVariant?.availableForSale && shopifyProduct.availableForSale,
		),
		stock: defaultVariant?.quantityAvailable ?? null,
		brand: shopifyProduct.vendor || details.brand || "",
		isBestSeller:
			(shopifyProduct.tags || []).some((tag) =>
				/bestseller|best-seller/i.test(tag),
			) ||
			(shopifyProduct.collections?.nodes || []).some((collection) =>
				/bestseller|best-seller/i.test(collection.handle),
			) ||
			false,
	};
}

export function ProductProvider({ children }) {
	const [products, setProducts] = useState([]);
	const [collections, setCollections] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const fetchProducts = useCallback(async ({ force = false } = {}) => {
		try {
			const [shopifyProducts, shopifyCollections] = await Promise.all([
				productService.getProducts({ force }),
				productService.getCollections({ force }),
			]);
			setProducts(shopifyProducts.map(normalizeProduct).filter(Boolean));
			setCollections(shopifyCollections);
			setError(null);
		} catch (fetchError) {
			setError(fetchError.message);
			console.error("Shopify catalog request failed:", fetchError);
		} finally {
			setLoading(false);
		}
	}, []);

	const refreshProducts = useCallback(
		(options) => {
			if (!products.length) setLoading(true);
			setError(null);
			return fetchProducts(options);
		},
		[fetchProducts, products.length],
	);

	useEffect(() => {
		fetchProducts();
	}, [fetchProducts]);

	useEffect(() => {
		const refreshWhenVisible = () => {
			if (document.visibilityState === "visible") fetchProducts();
		};
		const refreshInterval = window.setInterval(
			refreshWhenVisible,
			5 * 60 * 1000,
		);
		window.addEventListener("focus", refreshWhenVisible);
		document.addEventListener("visibilitychange", refreshWhenVisible);
		return () => {
			window.clearInterval(refreshInterval);
			window.removeEventListener("focus", refreshWhenVisible);
			document.removeEventListener("visibilitychange", refreshWhenVisible);
		};
	}, [fetchProducts]);

	const getProduct = useCallback(
		(idOrSlug) => {
			if (!idOrSlug) return null;
			const target = String(idOrSlug).toLowerCase().trim();
			return (
				products.find((product) =>
					[
						product.id,
						product.slug,
						product.shopifyId,
						product.legacyId,
						product.name,
					].some((value) => String(value || "").toLowerCase() === target),
				) || null
			);
		},
		[products],
	);

	return (
		<ProductContext.Provider
			value={{
				products,
				collections,
				loading,
				error,
				categories: CATEGORIES,
				getProduct,
				refreshProducts,
			}}
		>
			{children}
		</ProductContext.Provider>
	);
}

export function useProducts() {
	const context = useContext(ProductContext);
	if (!context) {
		throw new Error("useProducts must be used within a ProductProvider");
	}
	return context;
}
