import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../context/useCart";

export default function CheckoutPage() {
	const {
		cartItems,
		loading,
		isUpdating,
		getCheckoutUrl,
		updateCartAttributes,
	} = useCart();
	const location = useLocation();
	const navigate = useNavigate();
	const [error, setError] = useState("");
	const [attempt, setAttempt] = useState(0);
	const redirectStarted = useRef(false);
	const orderNote = location.state?.orderNote?.trim() || "";

	useEffect(() => {
		if (loading || isUpdating || redirectStarted.current) return;
		if (!cartItems.length) {
			navigate("/cart", { replace: true });
			return;
		}

		redirectStarted.current = true;
		const redirectToShopify = async () => {
			try {
				if (orderNote) {
					const updatedCart = await updateCartAttributes([
						{ key: "Order instructions", value: orderNote },
					]);
					if (!updatedCart) {
						throw new Error("Shopify could not save your order instructions.");
					}
				}

				const checkoutUrl = await getCheckoutUrl();
				if (new URL(checkoutUrl).protocol !== "https:") {
					throw new Error("Shopify returned an invalid checkout URL.");
				}
				window.location.assign(checkoutUrl);
			} catch (checkoutError) {
				redirectStarted.current = false;
				setError(
					checkoutError.message ||
						"Unable to open Shopify checkout. Please try again.",
				);
			}
		};

		redirectToShopify();
	}, [
		attempt,
		cartItems.length,
		getCheckoutUrl,
		isUpdating,
		loading,
		navigate,
		orderNote,
		updateCartAttributes,
	]);

	return (
		<div className="flex min-h-[70vh] items-center justify-center bg-white px-4 py-16">
			<div className="max-w-md text-center">
				{error ? (
					<>
						<p className="text-sm text-red-700" role="alert">
							{error}
						</p>
						<div className="mt-5 flex items-center justify-center gap-4">
							<button
								type="button"
								onClick={() => {
									setError("");
									setAttempt((current) => current + 1);
								}}
								className="text-xs font-semibold text-ink underline"
							>
								Try again
							</button>
							<Link
								to="/cart"
								className="text-xs font-semibold text-ink underline"
							>
								Return to cart
							</Link>
						</div>
					</>
				) : (
					<p className="text-sm text-ink/60" role="status">
						{loading || isUpdating
							? "Preparing your cart..."
							: "Redirecting to Shopify secure checkout..."}
					</p>
				)}
			</div>
		</div>
	);
}
