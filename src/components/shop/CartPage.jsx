import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
	Trash2,
	ArrowRight,
	ShoppingBag,
	Sparkles,
	ShieldCheck,
	Truck,
	Tag,
	Check,
	ArrowLeft,
	Gift,
} from "lucide-react";
import { useCart } from "../../context/useCart";
import { formatSpec } from "../../data/products";
import { formatCurrency } from "../../utils/formatCurrency";

const FREE_SHIPPING_THRESHOLD = 999;

export default function CartPage() {
	const {
		cartItems,
		updateQuantity,
		removeFromCart,
		subtotal,
		total,
		taxAmount,
		currencyCode,
		discountCodes,
		cartError,
		isUpdating,
		applyDiscountCode,
		clearCart,
	} = useCart();
	const navigate = useNavigate();

	const [promoCode, setPromoCode] = useState("");
	const [appliedDiscount, setAppliedDiscount] = useState(null);
	const [promoError, setPromoError] = useState("");
	const [orderNote, setOrderNote] = useState("");

	const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
	const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
	const activeDiscount = discountCodes.find((discount) => discount.applicable);
	const estimatedTax = taxAmount;
	const finalTotal = total;

	const handleApplyPromo = async (e) => {
		e.preventDefault();
		setPromoError("");
		const code = promoCode.trim().toUpperCase();
		if (!code) return;
		const updatedCart = await applyDiscountCode(code);
		if (!updatedCart) {
			setPromoError("Shopify could not apply this code to your current cart.");
			return;
		}
		setAppliedDiscount({ code });
	};

	const handleRemovePromo = async () => {
		await applyDiscountCode("");
		setAppliedDiscount(null);
		setPromoCode("");
		setPromoError("");
	};

	if (cartItems.length === 0) {
		return (
			<div className="min-h-[75vh] bg-white py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
				<div className="max-w-md w-full text-center space-y-5">
					<div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand/10 text-brand">
						<ShoppingBag className="h-10 w-10" />
					</div>
					<div>
						<h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
							Your Botanical Cart is Empty
						</h1>
						<p className="mt-2 text-xs sm:text-sm text-ink/60 max-w-sm mx-auto">
							Experience the restorative power of authentic
							Ayurvedic formulations crafted with
							standardized herbal extracts.
						</p>
					</div>
					<div className="pt-2">
						<Link
							to="/shop"
							className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-brand hover:shadow-lg"
						>
							<span>Explore Botanical Dispensary</span>
							<ArrowRight className="h-4 w-4" />
						</Link>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-white pb-20 pt-8">
			<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
				{cartError && (
					<div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
						{cartError}
					</div>
				)}
				{/* Breadcrumbs & Header */}
				<div className="mb-8">
					<nav className="flex items-center gap-2 text-xs text-ink/50 mb-3">
						<Link to="/" className="hover:text-ink">
							Home
						</Link>
						<span>/</span>
						<Link to="/shop" className="hover:text-ink">
							Shop
						</Link>
						<span>/</span>
						<span className="font-semibold text-ink">
							Cart
						</span>
					</nav>
					<div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-ink/10 pb-5">
						<h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
							Your Wellness Cart
						</h1>
						<span className="text-xs text-ink/60 font-medium">
							{cartItems.reduce(
								(sum, item) => sum + item.quantity,
								0,
							)}{" "}
							items selected
						</span>
					</div>
				</div>

				{/* Free Shipping Progress Indicator */}
				<div className="mb-8 rounded-2xl border border-brand/20 bg-brand/5 p-4 sm:p-5">
					<div className="flex items-center justify-between text-xs sm:text-sm">
						<div className="flex items-center gap-2 font-medium text-ink">
							<Truck className="h-4 w-4 text-brand shrink-0" />
							{remainingForFreeShipping > 0 ? (
								<span>
									Add{" "}
									<strong className="text-brand-dark">
										₹
										{remainingForFreeShipping.toFixed(
											2,
										)}
									</strong>{" "}
									more to unlock{" "}
									<strong>
										Free Nationwide Shipping
									</strong>
									!
								</span>
							) : (
								<span className="text-emerald-700 font-semibold flex items-center gap-1.5">
									<Sparkles className="h-4 w-4" />{" "}
									"You've unlocked Complimentary Nationwide Shipping!"
								</span>
							)}
						</div>
						<span className="hidden sm:inline-block text-xs text-ink/50 font-semibold">
							Threshold: ₹{FREE_SHIPPING_THRESHOLD}
						</span>
					</div>
					<div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-ink/10">
						<div
							className="h-full bg-brand transition-all duration-500 ease-out"
							style={{ width: `${progress}%` }}
						/>
					</div>
				</div>

				{/* Two-Column Grid: Left Items + Right Order Summary */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
					{/* Left Column: Items */}
					<div className="lg:col-span-8 space-y-6">
						<div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
							{/* Table Header */}
							<div className="hidden sm:grid grid-cols-12 gap-4 border-b border-ink/10 bg-ink/[0.02] px-6 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-ink/60">
								<div className="col-span-6">
									Botanical Remedy
								</div>
								<div className="col-span-2 text-center">
									Quantity
								</div>
								<div className="col-span-2 text-right">
									Price
								</div>
								<div className="col-span-2 text-right">
									Subtotal
								</div>
							</div>

							{/* Items List */}
							<div className="divide-y divide-ink/10 px-4 sm:px-6">
								{cartItems.map(
									({ lineId, product, variant, quantity }) => (
										<div
											key={lineId}
											className="py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
										>
											{/* Product thumbnail and details */}
											<div className="sm:col-span-6 flex items-center gap-4">
												<div className="h-20 w-18 shrink-0 overflow-hidden rounded-xl bg-ink/5 border border-ink/10">
													<img
														src={
															product.imageUrl?.startsWith(
																"http",
															) ||
															product.imageUrl?.startsWith(
																"/",
															)
																? product.imageUrl
																: `/${product.imageUrl || "4.jpg"}`
														}
														alt={
															product.name
														}
														className="h-full w-full object-cover"
													/>
												</div>
												<div className="min-w-0 flex-1">
													<span className="text-[10px] font-semibold uppercase tracking-wider text-brand">
														{
															product.category
														}
													</span>
													<h3 className="text-sm sm:text-base font-semibold text-ink truncate">
														{
															product.name
														}
													</h3>
													<p className="text-xs text-ink/50">
														{variant?.selectedOptions?.length
															? variant.selectedOptions
																	.map((option) => `${option.name}: ${option.value}`)
																	.join(" · ")
															: formatSpec(product)}
													</p>
													<button
														type="button"
														onClick={() =>
															removeFromCart(lineId)
														}
														className="mt-2 flex items-center gap-1 text-[11px] text-red-600 hover:text-red-700 transition-colors cursor-pointer"
													>
														<Trash2 className="h-3 w-3" />
														<span>
															Remove
														</span>
													</button>
												</div>
											</div>

											{/* Quantity */}
											<div className="sm:col-span-2 flex items-center justify-between sm:justify-center">
												<span className="sm:hidden text-xs text-ink/60">
													Quantity:
												</span>
												<div className="flex items-center rounded-lg border border-ink/20 bg-white">
													<button
														type="button"
														disabled={isUpdating}
														onClick={() =>
															updateQuantity(lineId, quantity - 1)
														}
														className="px-2.5 py-1 text-xs font-semibold text-ink hover:bg-ink/5 transition-colors cursor-pointer"
														aria-label="Decrease quantity"
													>
														-
													</button>
													<span className="w-8 text-center text-xs font-semibold text-ink">
														{quantity}
													</span>
													<button
														type="button"
														disabled={isUpdating}
														onClick={() =>
															updateQuantity(lineId, quantity + 1)
														}
														className="px-2.5 py-1 text-xs font-semibold text-ink hover:bg-ink/5 transition-colors cursor-pointer"
														aria-label="Increase quantity"
													>
														+
													</button>
												</div>
											</div>

											{/* Unit Price */}
											<div className="hidden sm:block sm:col-span-2 text-right text-xs font-medium text-ink/70">
												{formatCurrency(product.price, product.currencyCode)}
											</div>

											{/* Item Subtotal */}
											<div className="sm:col-span-2 flex items-center justify-between sm:justify-end text-right">
												<span className="sm:hidden text-xs text-ink/60">
													Total:
												</span>
												<span className="text-sm font-bold text-ink">
													{formatCurrency(
														product.price * quantity,
														product.currencyCode,
													)}
												</span>
											</div>
										</div>
									),
								)}
							</div>
						</div>

						{/* Complimentary Ayurvedic Gift callout */}
						<div className="flex items-center gap-3.5 rounded-2xl border border-ink/10 bg-gradient-to-r from-brand/5 via-amber-50 to-transparent p-4 sm:p-5">
							<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-brand">
								<Gift className="h-5 w-5" />
							</div>
							<div className="flex-1 text-xs">
								<h4 className="font-semibold text-ink">
									Complimentary Ayurvedic Botanical
									Sample Included
								</h4>
								<p className="text-ink/60 mt-0.5">
									Every Avyora order includes a
									complimentary 10ml concentrated
									botanical elixir sample tailored to
									seasonal balance.
								</p>
							</div>
						</div>

						{/* Special instructions / Dosha Note */}
						<div className="rounded-2xl border border-ink/10 bg-white p-5">
							<label className="block text-xs font-semibold uppercase tracking-wider text-ink/80 mb-2">
								Add Order Instructions or Dosha
								Consultation Notes (Optional)
							</label>
							<textarea
								rows={2}
								value={orderNote}
								onChange={(e) =>
									setOrderNote(e.target.value)
								}
								placeholder="e.g. Leave package in shade, specific health considerations, or gift packaging requested..."
								className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink placeholder:text-ink/40 focus:border-brand focus:outline-none"
							/>
						</div>

						{/* Clear cart & continue shopping buttons */}
						<div className="flex items-center justify-between pt-2">
							<Link
								to="/shop"
								className="inline-flex items-center gap-2 text-xs font-semibold text-ink/70 hover:text-brand transition-colors"
							>
								<ArrowLeft className="h-3.5 w-3.5" />
								<span>Continue Shopping</span>
							</Link>
							<button
								type="button"
								onClick={clearCart}
								className="text-xs text-ink/40 hover:text-red-600 transition-colors underline cursor-pointer"
							>
								Clear Entire Cart
							</button>
						</div>
					</div>

					{/* Right Column: Order Summary */}
					<div className="lg:col-span-4">
						<div className="sticky top-24 rounded-3xl border border-ink/10 bg-white p-6 sm:p-7 shadow-xl">
							<h2 className="text-lg font-bold text-ink border-b border-ink/10 pb-4">
								Order Summary
							</h2>

							{/* Promo code input */}
							<div className="mt-5 border-b border-ink/10 pb-5">
								<form
									onSubmit={handleApplyPromo}
									className="space-y-2"
								>
									<label className="block text-[11px] font-semibold uppercase tracking-wider text-ink/70">
										Promo / Member Voucher
									</label>
									<div className="flex gap-2">
										<div className="relative flex-1">
											<Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink/40" />
											<input
												type="text"
												value={promoCode}
												onChange={(e) =>
													setPromoCode(
														e.target
															.value,
													)
												}
												placeholder="Enter coupon code"
												className="w-full rounded-xl border border-ink/20 py-2.5 pl-9 pr-3 text-xs text-ink uppercase placeholder:normal-case placeholder:text-ink/40 focus:border-brand focus:outline-none"
											/>
										</div>
										<button
											type="submit"
											className="rounded-xl border border-ink bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand hover:border-brand transition-colors cursor-pointer"
										>
											Apply
										</button>
									</div>
								</form>

								{(activeDiscount || appliedDiscount) && (
									<div className="mt-2 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">
										<div className="flex items-center gap-1.5">
											<Check className="h-3.5 w-3.5 text-emerald-600" />
											<span>
												{(activeDiscount || appliedDiscount).code}
											</span>
										</div>
										<button
											type="button"
											onClick={
												handleRemovePromo
											}
											className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
										>
											Remove
										</button>
									</div>
								)}

								{promoError && (
									<p className="mt-1.5 text-[11px] text-red-600">
										{promoError}
									</p>
								)}
							</div>

							{/* Financial Breakdown */}
							<div className="space-y-3 py-5 text-xs border-b border-ink/10">
								<div className="flex justify-between text-ink/70">
									<span>Subtotal</span>
									<span className="font-semibold text-ink">
										{formatCurrency(subtotal, currencyCode)}
									</span>
								</div>

								{(activeDiscount || appliedDiscount) && (
									<div className="flex justify-between text-emerald-700 font-medium">
										<span>
											Discount (
											{(activeDiscount || appliedDiscount).code})
										</span>
										<span>Applied by Shopify</span>
									</div>
								)}

								<div className="flex justify-between text-ink/70">
									<span>Shipping</span>
									<span>Calculated at checkout</span>
								</div>

								<div className="flex justify-between text-ink/70">
									<span>Estimated Tax</span>
									<span>{estimatedTax > 0 ? formatCurrency(estimatedTax, currencyCode) : "Calculated at checkout"}</span>
								</div>
							</div>

							{/* Total */}
							<div className="py-4 flex items-baseline justify-between">
								<div>
									<span className="text-sm font-bold text-ink">
										Total
									</span>
									<span className="block text-[10px] text-ink/40">
										Final amount confirmed at checkout
									</span>
								</div>
								<span className="text-2xl font-extrabold text-ink">
									{formatCurrency(finalTotal, currencyCode)}
								</span>
							</div>

							{/* Payment method preview badge */}
							<div className="rounded-xl bg-ink/[0.03] p-3 text-[11px] text-ink/70 mb-5">
								<p className="font-semibold text-ink">
									Payment and delivery options:
								</p>
								<p className="mt-1 text-ink/60">
									Choose the available options securely at Shopify checkout.
								</p>
							</div>

							{/* Proceed to Checkout Button */}
							<button
								type="button"
								onClick={() => {
									navigate("/checkout", {
										state: {
											appliedDiscount: activeDiscount || appliedDiscount,
											orderNote,
										},
									});
								}}
								className="w-full flex items-center justify-center gap-2 rounded-2xl bg-ink py-4 px-6 text-xs font-bold uppercase tracking-widest text-white shadow-lg transition-all hover:bg-brand hover:shadow-xl cursor-pointer"
							>
								<span>Proceed to Checkout</span>
								<ArrowRight className="h-4 w-4" />
							</button>

							{/* Security & Trust notes */}
							<div className="mt-5 space-y-2 pt-2 text-[11px] text-ink/50 text-center">
								<div className="flex items-center justify-center gap-2">
									<ShieldCheck className="h-3.5 w-3.5 text-brand" />
									<span>
										Bank-Grade 256-Bit SSL
										Encryption
									</span>
								</div>
								<p>
									Need assistance? Contact our
									Ayurvedic support team anytime.
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
