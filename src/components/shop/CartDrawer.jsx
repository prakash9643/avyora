import { useNavigate } from "react-router-dom";
import { X, Trash2, ArrowRight, ShoppingBag, Sparkles } from "lucide-react";
import { useCart } from "../../context/useCart";
import { formatSpec } from "../../data/products";
import { formatCurrency } from "../../utils/formatCurrency";

const FREE_SHIPPING_THRESHOLD = 999;

export default function CartDrawer() {
	const {
		isCartOpen,
		setIsCartOpen,
		cartItems,
		cartCount,
		updateQuantity,
		removeFromCart,
		subtotal,
		currencyCode,
		clearCart,
		cartError,
		isUpdating,
	} = useCart();
	const navigate = useNavigate();

	if (!isCartOpen) return null;

	const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
	const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

	const handleCheckout = () => {
		setIsCartOpen(false);
		navigate("/checkout");
	};

	const handleViewCart = () => {
		setIsCartOpen(false);
		navigate("/cart");
	};

	return (
		<div className="fixed inset-0 z-50 overflow-hidden">
			{/* Backdrop */}
			<div
				className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300"
				onClick={() => setIsCartOpen(false)}
			/>

			<div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
				<div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between">
					{/* Header */}
					<div className="border-b border-ink/10 px-6 py-5">
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2">
								<ShoppingBag className="h-5 w-5 text-ink" />
								<h2 className="text-lg font-semibold text-ink">
									Your Botanical Cart
								</h2>
								<span className="rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
									{cartCount ?? cartItems.length}
								</span>
							</div>
							<button
								type="button"
								onClick={() => setIsCartOpen(false)}
								className="rounded-full p-2 text-ink/60 hover:bg-ink/5 hover:text-ink transition-colors cursor-pointer"
								aria-label="Close cart"
							>
								<X className="h-5 w-5" />
							</button>
						</div>

						{/* Free shipping bar */}
						<div className="mt-4 rounded-md bg-ink/[0.03] p-3 text-xs">
							{remainingForFreeShipping > 0 ? (
								<p className="text-ink/70">
									Add{" "}
									<span className="font-semibold text-brand">
										{formatCurrency(remainingForFreeShipping, currencyCode)}
									</span>{" "}
									more to enjoy <strong>Complimentary Shipping</strong>.
								</p>
							) : (
								<p className="flex items-center gap-1.5 font-medium text-emerald-700">
									<Sparkles className="h-4 w-4" />
									You unlocked Complimentary Shipping!
								</p>
							)}
							<div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
								<div
									className="h-full bg-brand transition-all duration-500 ease-out"
									style={{ width: `${progress}%` }}
								/>
							</div>
						</div>
					</div>

					{/* Cart Items List */}
					<div className="flex-1 overflow-y-auto px-6 py-4">
						{cartError && (
							<div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
								{cartError}
							</div>
						)}
						{cartItems.length === 0 ? (
							<div className="flex h-full flex-col items-center justify-center space-y-4 text-center">
								<div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink/5 text-ink/30">
									<ShoppingBag className="h-8 w-8" />
								</div>
								<div>
									<h3 className="text-base font-medium text-ink">
										Your cart is empty
									</h3>
									<p className="mt-1 text-xs text-ink/50">
										Discover authentic Ayurvedic remedies to begin your ritual.
									</p>
								</div>
								<button
									type="button"
									onClick={() => setIsCartOpen(false)}
									className="border border-ink px-6 py-2 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:bg-brand hover:border-brand hover:text-white cursor-pointer"
								>
									Explore Remedies
								</button>
							</div>
						) : (
							<div className="space-y-4 divide-y divide-ink/5">
								{cartItems.map(({ lineId, product, variant, quantity }) => (
									<div key={lineId} className="pt-4 flex gap-4">
										<div className="h-20 w-16 shrink-0 overflow-hidden bg-ink/5">
											<img
												src={product.imageUrl?.startsWith("http") || product.imageUrl?.startsWith("/") ? product.imageUrl : `/${product.imageUrl || "4.jpg"}`}
												alt={product.name}
												className="h-full w-full object-cover"
											/>
										</div>

										<div className="flex flex-1 flex-col justify-between">
											<div>
												<div className="flex justify-between items-start">
													<h4 className="text-sm font-semibold text-ink">
														{product.name}
													</h4>
													<button
														type="button"
														disabled={isUpdating}
														onClick={() => removeFromCart(lineId)}
														className="text-ink/40 hover:text-red-600 transition-colors p-1 cursor-pointer"
														aria-label={`Remove ${product.name}`}
													>
														<Trash2 className="h-3.5 w-3.5" />
													</button>
												</div>
												<p className="text-[11px] text-ink/50">
													{variant?.selectedOptions?.length
														? variant.selectedOptions
																.map((option) => `${option.name}: ${option.value}`)
																.join(" · ")
														: formatSpec(product)}
												</p>
											</div>

											<div className="flex items-center justify-between mt-2">
												{/* Qty controller */}
												<div className="flex items-center border border-ink/20">
													<button
														type="button"
														disabled={isUpdating}
														onClick={() =>
															updateQuantity(lineId, quantity - 1)
														}
														className="px-2 py-0.5 text-xs font-semibold text-ink hover:bg-ink/5 cursor-pointer"
													>
														-
													</button>
													<span className="w-6 text-center text-xs font-semibold">
														{quantity}
													</span>
													<button
														type="button"
														disabled={isUpdating}
														onClick={() =>
															updateQuantity(lineId, quantity + 1)
														}
														className="px-2 py-0.5 text-xs font-semibold text-ink hover:bg-ink/5 cursor-pointer"
													>
														+
													</button>
												</div>

												<div className="text-right">
													<span className="text-xs font-semibold text-ink">
														{formatCurrency(product.price * quantity, product.currencyCode)}
													</span>
												</div>
											</div>
										</div>
									</div>
								))}
							</div>
						)}
					</div>

					{/* Footer Checkout */}
					{cartItems.length > 0 && (
						<div className="border-t border-ink/10 px-6 py-5 bg-ink/[0.02]">
							<div className="space-y-1.5 text-xs">
								<div className="flex justify-between text-ink/70">
									<span>Subtotal</span>
									<span className="font-semibold text-ink text-sm">
										{formatCurrency(subtotal, currencyCode)}
									</span>
								</div>
								<div className="flex justify-between text-ink/50">
									<span>Shipping</span>
									<span>
										{remainingForFreeShipping === 0
											? "FREE"
											: "Calculated at checkout"}
									</span>
								</div>
							</div>

							<div className="mt-4 space-y-2">
								<button
									type="button"
									onClick={handleCheckout}
									className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-brand hover:shadow-lg cursor-pointer"
								>
									<span>Proceed to Checkout</span>
									<ArrowRight className="h-4 w-4" />
								</button>

								<button
									type="button"
									onClick={handleViewCart}
									className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-ink/20 bg-white py-2.5 text-xs font-semibold text-ink hover:bg-ink/5 transition-colors cursor-pointer"
								>
									<span>View Full Cart & Vouchers</span>
								</button>
							</div>

							<div className="mt-3 flex items-center justify-between text-[11px] text-ink/40">
								<span>Shopify secure checkout</span>
								<button
									type="button"
									onClick={clearCart}
									className="hover:text-ink underline cursor-pointer"
								>
									Clear Cart
								</button>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

