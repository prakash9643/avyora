import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { CartContext } from "./cart-context";
import { useProducts, normalizeProduct } from "./ProductContext";
import { useAuth } from "./AuthContext";
import { cartService } from "../services/shopify/cartService";

const CART_ID_STORAGE_KEY = "avyora_shopify_cart_id";

function getStoredCartId() {
	try {
		return localStorage.getItem(CART_ID_STORAGE_KEY);
	} catch {
		return null;
	}
}

function saveCartId(cartId) {
	try {
		if (cartId) localStorage.setItem(CART_ID_STORAGE_KEY, cartId);
		else localStorage.removeItem(CART_ID_STORAGE_KEY);
	} catch (error) {
		console.error("Could not persist the Shopify cart identifier:", error);
	}
}

function normalizeCartLine(line, products) {
	const variant = line.merchandise;
	const shopifyProduct = variant?.product;
	if (!variant?.id || !shopifyProduct?.handle) return null;

	const cachedProduct = products.find(
		(product) => product.id === shopifyProduct.handle,
	);
	const product =
		cachedProduct ||
		normalizeProduct({
			...shopifyProduct,
			variants: { nodes: [variant] },
		});
	if (!product) return null;

	return {
		lineId: line.id,
		variantId: variant.id,
		product: {
			...product,
			price: Number(variant.price?.amount),
			originalPrice: variant.compareAtPrice?.amount
				? Number(variant.compareAtPrice.amount)
				: null,
			currencyCode: variant.price?.currencyCode,
			availableForSale: Boolean(variant.availableForSale),
		},
		variant,
		quantity: line.quantity,
	};
}

export function matchProduct(itemProduct, target) {
	if (!itemProduct || !target) return false;
	const targetId =
		typeof target === "object"
			? target.id || target.shopifyId || target.slug
			: target;
	return [
		itemProduct.id,
		itemProduct.shopifyId,
		itemProduct.slug,
		itemProduct.legacyId,
	]
		.filter(Boolean)
		.some((id) => String(id) === String(targetId));
}

export function CartProvider({ children }) {
	const { products } = useProducts();
	const { shopifyCustomerAccessToken } = useAuth();
	const [cart, setCart] = useState(null);
	const [isCartOpen, setIsCartOpen] = useState(false);
	const [selectedProduct, setSelectedProduct] = useState(null);
	const [loading, setLoading] = useState(true);
	const [cartError, setCartError] = useState("");
	const [isUpdating, setIsUpdating] = useState(false);
	const pendingOperationsRef = useRef(0);
	const queueRef = useRef(Promise.resolve());
	const cartRef = useRef(null);

	useEffect(() => {
		cartRef.current = cart;
	}, [cart]);

	const enqueue = useCallback((operation) => {
		const result = queueRef.current.then(operation, operation);
		queueRef.current = result.catch(() => {});
		return result;
	}, []);

	const syncCart = useCallback(async (cartId) => {
		if (!cartId) {
			cartRef.current = null;
			setCart(null);
			saveCartId(null);
			return null;
		}
		const updatedCart = await cartService.getCart(cartId);
		if (!updatedCart) {
			cartRef.current = null;
			setCart(null);
			saveCartId(null);
			return null;
		}
		cartRef.current = updatedCart;
		setCart(updatedCart);
		saveCartId(updatedCart.id);
		return updatedCart;
	}, []);

	useEffect(() => {
		let active = true;
		const loadCart = async () => {
			try {
				const cartId = getStoredCartId();
				if (!cartId) {
					if (active) setCart(null);
					return;
				}
				const restoredCart = await cartService.getCart(cartId);
				if (active) {
					cartRef.current = restoredCart;
					setCart(restoredCart);
					saveCartId(restoredCart?.id || null);
				}
			} catch (error) {
				if (active) {
					cartRef.current = null;
					setCart(null);
					setCartError(error.message);
					saveCartId(null);
				}
			} finally {
				if (active) setLoading(false);
			}
		};
		loadCart();
		return () => {
			active = false;
		};
	}, []);

	useEffect(() => {
		if (!cart?.id || !shopifyCustomerAccessToken) return;
		enqueue(async () => {
			try {
				const updatedCart = await cartService.updateBuyerIdentity(cart.id, {
					customerAccessToken: shopifyCustomerAccessToken,
				});
				cartRef.current = updatedCart;
				setCart(updatedCart);
				setCartError("");
			} catch (error) {
				setCartError(error.message);
				console.error("Could not attach the customer to the Shopify cart:", error);
			}
		});
	}, [cart?.id, enqueue, shopifyCustomerAccessToken]);

	const cartItems = useMemo(
		() =>
			(cart?.lines?.nodes || [])
				.map((line) => normalizeCartLine(line, products))
				.filter(Boolean),
		[cart, products],
	);

	const runCartOperation = useCallback(
		(operation) => {
			pendingOperationsRef.current += 1;
			setIsUpdating(true);
			return enqueue(async () => {
				setCartError("");
				try {
					const updatedCart = await operation();
					if (updatedCart) {
						cartRef.current = updatedCart;
						setCart(updatedCart);
						saveCartId(updatedCart.id);
					}
					return updatedCart;
				} catch (error) {
					setCartError(error.message || "The cart could not be updated.");
					console.error("Shopify cart operation failed:", error);
					return null;
				} finally {
					pendingOperationsRef.current -= 1;
					if (pendingOperationsRef.current === 0) setIsUpdating(false);
				}
			});
		},
		[enqueue],
	);

	const addToCart = useCallback(
		(product, quantity = 1, selectedVariantId = product?.defaultVariantId) => {
			const operation = runCartOperation(async () => {
				const variant = product?.variants?.find(
					(item) => item.id === selectedVariantId,
				);
				if (!selectedVariantId || !variant || !variant.availableForSale) {
					throw new Error("This product option is currently unavailable.");
				}
				const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
				const line = {
					merchandiseId: selectedVariantId,
					quantity: safeQuantity,
				};
				const buyerIdentity = shopifyCustomerAccessToken
					? { customerAccessToken: shopifyCustomerAccessToken }
					: undefined;
				const activeCartId = cartRef.current?.id;
				const updatedCart = activeCartId
					? await cartService.addLines(activeCartId, [line])
					: await cartService.createCart([line], buyerIdentity);
				setIsCartOpen(true);
				return updatedCart;
			});
			return operation.then((updatedCart) => {
				if (!updatedCart) setIsCartOpen(true);
				return updatedCart;
			});
		},
		[runCartOperation, shopifyCustomerAccessToken],
	);

	const removeFromCart = useCallback(
		(lineId) =>
			runCartOperation(async () => {
				const activeCartId = cartRef.current?.id;
				if (!activeCartId) return null;
				return cartService.removeLines(activeCartId, [lineId]);
			}),
		[runCartOperation],
	);

	const updateQuantity = useCallback(
		(lineId, newQuantity) => {
			if (newQuantity <= 0) return removeFromCart(lineId);
			return runCartOperation(async () => {
				const activeCartId = cartRef.current?.id;
				if (!activeCartId) return null;
				return cartService.updateLines(activeCartId, [
					{ id: lineId, quantity: Math.floor(newQuantity) },
				]);
			});
		},
		[removeFromCart, runCartOperation],
	);

	const clearCart = useCallback(
		() =>
			runCartOperation(async () => {
				const activeCart = cartRef.current;
				const lineIds = activeCart?.lines?.nodes?.map((line) => line.id) || [];
				if (!activeCart?.id || !lineIds.length) return activeCart;
				return cartService.removeLines(
					activeCart.id,
					lineIds,
				);
			}),
		[runCartOperation],
	);

	const applyDiscountCode = useCallback(
		(code) =>
			runCartOperation(async () => {
				const activeCartId = cartRef.current?.id;
				if (!activeCartId) throw new Error("Add an item before applying a code.");
				const updatedCart = await cartService.updateDiscountCodes(
					activeCartId,
					code ? [code] : [],
				);
				if (
					code &&
					!updatedCart.discountCodes?.some(
						(discount) =>
							discount.code.toLowerCase() === code.toLowerCase() &&
							discount.applicable,
					)
				) {
					throw new Error("This discount code is invalid or does not apply to this cart.");
				}
				return updatedCart;
			}),
		[runCartOperation],
	);

	const updateBuyerIdentity = useCallback(
		(buyerIdentity) =>
			runCartOperation(async () => {
				const activeCartId = cartRef.current?.id;
				if (!activeCartId) throw new Error("Your Shopify cart is unavailable.");
				return cartService.updateBuyerIdentity(activeCartId, {
					...buyerIdentity,
					...(shopifyCustomerAccessToken
						? { customerAccessToken: shopifyCustomerAccessToken }
						: {}),
				});
			}),
		[runCartOperation, shopifyCustomerAccessToken],
	);

	const updateCartAttributes = useCallback(
		(attributes) =>
			runCartOperation(async () => {
				const activeCartId = cartRef.current?.id;
				if (!activeCartId) throw new Error("Your Shopify cart is unavailable.");
				return cartService.updateAttributes(activeCartId, attributes);
			}),
		[runCartOperation],
	);

	const updateDeliveryAddress = useCallback(
		(deliveryAddress) =>
			runCartOperation(async () => {
				const activeCartId = cartRef.current?.id;
				if (!activeCartId) throw new Error("Your Shopify cart is unavailable.");
				return cartService.setDeliveryAddress(activeCartId, deliveryAddress);
			}),
		[runCartOperation],
	);

	const getCheckoutUrl = useCallback(
		() =>
			enqueue(async () => {
				const activeCartId = cartRef.current?.id;
				if (!activeCartId) throw new Error("Your Shopify cart is empty.");
				const currentCart = await syncCart(activeCartId);
				if (!currentCart?.checkoutUrl) {
					throw new Error("Shopify did not return a checkout URL.");
				}
				return currentCart.checkoutUrl;
			}),
		[enqueue, syncCart],
	);

	const isProductInCart = useCallback(
		(product, variantId = product?.defaultVariantId) =>
			cartItems.some(
				(item) =>
					(variantId && item.variantId === variantId) ||
					(!variantId && matchProduct(item.product, product)),
			),
		[cartItems],
	);

	const getProductCartQuantity = useCallback(
		(product, variantId = product?.defaultVariantId) => {
			const found = cartItems.find(
				(item) =>
					(variantId && item.variantId === variantId) ||
					(!variantId && matchProduct(item.product, product)),
			);
			return found ? found.quantity : 0;
		},
		[cartItems],
	);
	const getProductCartLineId = useCallback(
		(product, variantId = product?.defaultVariantId) =>
			cartItems.find(
				(item) =>
					(variantId && item.variantId === variantId) ||
					(!variantId && matchProduct(item.product, product)),
			)?.lineId || null,
		[cartItems],
	);

	const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
	const subtotal = Number(cart?.cost?.subtotalAmount?.amount || 0);
	const total = Number(cart?.cost?.totalAmount?.amount || 0);
	const taxAmount = Number(cart?.cost?.totalTaxAmount?.amount || 0);
	const currencyCode = cart?.cost?.totalAmount?.currencyCode || "INR";

	return (
		<CartContext.Provider
			value={{
				cart,
				cartItems,
				loading,
				isUpdating,
				cartError,
				clearCartError: () => setCartError(""),
				addToCart,
				removeFromCart,
				updateQuantity,
				clearCart,
				applyDiscountCode,
				updateBuyerIdentity,
				updateCartAttributes,
				updateDeliveryAddress,
				getCheckoutUrl,
				isProductInCart,
				getProductCartQuantity,
				getProductCartLineId,
				totalCount,
				cartCount: cartItems.length,
				itemCount: cartItems.length,
				subtotal,
				total,
				taxAmount,
				currencyCode,
				discountCodes: cart?.discountCodes || [],
				isCartOpen,
				setIsCartOpen,
				selectedProduct,
				setSelectedProduct,
			}}
		>
			{children}
		</CartContext.Provider>
	);
}
