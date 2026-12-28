import { useState, useEffect } from "react";
import { X, Check, Star, ShoppingBag, ShieldCheck, Sparkles } from "lucide-react";
import { useCart } from "../../context/useCart";
import { formatSpec } from "../../data/products";

export default function ProductDetailModal() {
	const {
		selectedProduct,
		setSelectedProduct,
		addToCart,
		updateQuantity,
		getProductCartQuantity,
		getProductCartLineId,
		isUpdating,
		cartError,
	} = useCart();
	const [quantity, setQuantity] = useState(1);

	const variantId = selectedProduct?.defaultVariantId;
	const inCartQty = selectedProduct
		? getProductCartQuantity(selectedProduct, variantId)
		: 0;
	const lineId = selectedProduct
		? getProductCartLineId(selectedProduct, variantId)
		: null;
	const isInCart = inCartQty > 0;
	const isCartMatch = isInCart && quantity === inCartQty;
	const isButtonDisabled =
		isCartMatch ||
		!selectedProduct?.availableForSale ||
		!variantId ||
		isUpdating;

	useEffect(() => {
		if (selectedProduct) {
			if (inCartQty > 0) {
				setQuantity(inCartQty);
			} else {
				setQuantity(1);
			}
		}
	}, [selectedProduct, inCartQty]);

	if (!selectedProduct) return null;

	const specs = [
		selectedProduct.volume,
		selectedProduct.dosage,
		selectedProduct.form,
	].filter(Boolean);

	async function handleAddOrUpdate() {
		if (isInCart) {
			const updatedCart = await updateQuantity(lineId, quantity);
			if (!updatedCart) return;
		} else {
			const updatedCart = await addToCart(selectedProduct, quantity, variantId);
			if (!updatedCart) return;
		}
		setSelectedProduct(null);
		setQuantity(1);
	}

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
			{/* Backdrop */}
			<div
				className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
				onClick={() => {
					setSelectedProduct(null);
					setQuantity(1);
				}}
			/>

			{/* Modal Box */}
			<div className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white shadow-2xl">
				{/* Close Button */}
				<button
					type="button"
					onClick={() => {
						setSelectedProduct(null);
						setQuantity(1);
					}}
					className="absolute right-4 top-4 z-20 rounded-full bg-white/80 p-2 text-ink/70 backdrop-blur-sm transition-colors hover:bg-ink hover:text-white"
					aria-label="Close modal"
				>
					<X className="h-5 w-5" />
				</button>

				<div className="grid grid-cols-1 md:grid-cols-2">
					{/* Product Image Column */}
					<div className="relative aspect-[4/5] bg-ink/5 md:aspect-auto md:h-full">
						<img
							src={selectedProduct.imageUrl?.startsWith("http") || selectedProduct.imageUrl?.startsWith("/") ? selectedProduct.imageUrl : `/${selectedProduct.imageUrl || "4.jpg"}`}
							alt={selectedProduct.name}
							className="h-full w-full object-cover"
						/>
						<div className="absolute left-4 top-4 flex flex-col gap-1.5">
							{selectedProduct.isBestSeller && (
								<span className="bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
									Best Seller
								</span>
							)}
						</div>
					</div>

					{/* Product Info Column */}
					<div className="flex flex-col justify-between p-6 sm:p-8">
						<div>
							<div className="flex items-center justify-between">
								<span className="text-[11px] font-semibold uppercase tracking-widest text-brand">
									{selectedProduct.category}
								</span>
								<div className="flex items-center gap-1 text-xs text-brand-dark">
									<Star className="h-3.5 w-3.5 fill-brand text-brand" />
									<span className="font-semibold">{selectedProduct.rating || 4.9}</span>
									<span className="text-ink/40">({selectedProduct.reviewsCount || 100}+)</span>
								</div>
							</div>

							<h2 className="mt-2 text-3xl font-bold text-ink sm:text-4xl">
								{selectedProduct.name}
							</h2>

							<p className="mt-1 text-xs font-medium uppercase tracking-widest text-ink/40">
								{selectedProduct.tagline} · {formatSpec(selectedProduct)}
							</p>

							{/* Price */}
							<div className="mt-4 flex items-baseline gap-2">
								<span className="text-2xl font-bold text-ink">
									₹{selectedProduct.price ? selectedProduct.price.toFixed(2) : "799.00"}
								</span>
								{selectedProduct.originalPrice && (
									<span className="text-sm text-ink/40 line-through">
										₹{selectedProduct.originalPrice.toFixed(2)}
									</span>
								)}
							</div>

							{/* Description */}
							<p className="mt-4 text-sm leading-relaxed text-ink/70">
								{selectedProduct.description}
							</p>

							{/* Specs Pills */}
							{specs.length > 0 && (
								<div className="mt-4 flex flex-wrap gap-2">
									{specs.map((spec) => (
										<span
											key={spec}
											className="border border-ink/15 bg-ink/[0.02] px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-ink/70"
										>
											{spec}
										</span>
									))}
								</div>
							)}

							{/* Key Claims */}
							{selectedProduct.keyClaims && (
								<div className="mt-5 space-y-2 border-t border-ink/10 pt-4">
									<p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
										Botanical Integrity
									</p>
									<ul className="grid grid-cols-1 gap-1.5 text-xs text-ink/80">
										{selectedProduct.keyClaims.map((claim, idx) => (
											<li key={idx} className="flex items-center gap-2">
												<Check className="h-3.5 w-3.5 shrink-0 text-brand" />
												<span>{claim}</span>
											</li>
										))}
									</ul>
								</div>
							)}

							{/* Usage instructions */}
							{selectedProduct.usageInstructions && (
								<div className="mt-4 border-t border-ink/10 pt-3">
									<p className="text-xs font-semibold uppercase tracking-wider text-ink/60">
										Suggested Usage
									</p>
									<p className="mt-1 text-xs text-ink/70">
										{selectedProduct.usageInstructions}
									</p>
								</div>
							)}
						</div>

						{/* Action Buttons */}
						<div className="mt-6 border-t border-ink/10 pt-4 space-y-3">
							<div className="flex items-center gap-4">
								{/* Quantity selector */}
								<div className="flex items-center border border-ink/20 shrink-0">
									<button
										type="button"
										onClick={() => setQuantity((q) => Math.max(1, q - 1))}
										className="px-3 py-2 text-sm font-semibold text-ink hover:bg-ink/5 cursor-pointer"
									>
										-
									</button>
									<span className="w-8 text-center text-sm font-semibold">
										{quantity}
									</span>
									<button
										type="button"
										onClick={() => setQuantity((q) => q + 1)}
										className="px-3 py-2 text-sm font-semibold text-ink hover:bg-ink/5 cursor-pointer"
									>
										+
									</button>
								</div>
								{cartError && (
									<p role="alert" className="text-xs text-red-600">
										{cartError}
									</p>
								)}

								{/* Add to Cart button */}
								<button
									type="button"
									disabled={isButtonDisabled}
									onClick={handleAddOrUpdate}
									className={`flex flex-1 min-w-0 items-center justify-center gap-2 py-3 px-3 sm:px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors whitespace-nowrap shadow-xs ${
										isButtonDisabled
											? "bg-emerald-600/90 text-white cursor-not-allowed opacity-90"
											: "bg-ink hover:bg-brand cursor-pointer"
									}`}
								>
									{isButtonDisabled ? (
										<>
											<Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
											<span>Added to Bag</span>
										</>
									) : (
										<>
											<ShoppingBag className="h-4 w-4 shrink-0" />
											<span className="truncate">
												{isInCart
													? `Update Bag • ₹${(selectedProduct.price * quantity).toFixed(0)}`
													: `Add to Bag • ₹${(selectedProduct.price * quantity).toFixed(0)}`}
											</span>
										</>
									)}
								</button>
							</div>

							<div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-ink/50">
								<span className="flex items-center gap-1">
									<ShieldCheck className="h-3.5 w-3.5 text-brand" />
									Ayurvedic Lab Verified
								</span>
								<span>•</span>
								<span className="flex items-center gap-1">
									<Sparkles className="h-3.5 w-3.5 text-brand" />
									Free Shipping over ₹999
								</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
