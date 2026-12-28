import { useCart } from "../../context/useCart";
import { useProducts } from "../../context/ProductContext";
import { formatCurrency } from "../../utils/formatCurrency";

export default function ShopFeature() {
	const { addToCart, setSelectedProduct } = useCart();
	const { getProduct } = useProducts();
	const product = getProduct("avyora-calmiva-plus-30ml");
	if (!product) return null;

	const specs = [product.volume, product.form].filter(Boolean);

	return (
		<section className="px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
			<div className="mx-auto grid max-w-7xl grid-cols-1 gap-px overflow-hidden bg-ink/10 lg:grid-cols-3">
				{/* Left: two stacked panels */}
				<div className="flex flex-col gap-px lg:col-span-1">
					{/* Green panel */}
					<div className="flex flex-1 flex-col justify-between bg-[#17371C] p-6 text-white sm:p-8">
						<div>
							<p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
								{product.category}
							</p>
							<div className="mt-5 aspect-[4/3] w-full overflow-hidden bg-white/10">
								<img
									src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEiUxKmfzfVjvE2yYOqDtIrR1Zz9sCHMhkoSxF"
									alt={product.name}
									className="h-full w-full object-cover"
								/>
							</div>
						</div>
					</div>

					{/* Black panel */}
					<div className="flex flex-1 flex-col justify-between bg-ink p-6 text-white sm:p-8">
						<div>
							<p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
								Good to Know
							</p>
							<h3 className="mt-5 text-xl font-semibold leading-snug">
								{product.benefit?.title || "A Ritual, Not a Quick Fix"}
							</h3>
							<p className="mt-3 text-sm leading-relaxed text-white/60">
								{product.benefit?.excerpt ||
									"Herbal blends like Calmiva+ are meant to be taken consistently, so their standardized extracts can support your body."}
							</p>
						</div>

						<button
							type="button"
							onClick={() => setSelectedProduct(product)}
							className="mt-6 inline-block w-fit border-b border-white/60 pb-1 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:border-brand hover:text-brand"
						>
							Read Botanical Study
						</button>
					</div>
				</div>

				{/* Right: image + copy */}
				<div className="grid grid-cols-1 items-center gap-6 bg-white p-8 sm:p-10 md:grid-cols-[1.3fr_1fr] lg:col-span-2 lg:p-10">
					<div className="mx-auto w-full max-w-md md:max-w-none">
						<img
							src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE9bn3m467tGE4iKHe0fNRy6jnQMua3DmZgqLc"
							alt={product.name}
							className="mx-auto h-auto w-full max-w-sm object-contain md:max-w-none cursor-pointer transition-transform duration-500 hover:scale-105"
							onClick={() => setSelectedProduct(product)}
						/>
					</div>

					<div className="mx-auto max-w-xl text-center md:mx-0 md:text-left">
						<div className="mb-5 flex items-center justify-center gap-4 md:justify-start">
							<span className="h-px w-8 bg-ink/30" />
							<span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
								{product.isBestSeller ? "Best Seller" : product.category}
							</span>
						</div>

						<h2 className="text-4xl font-bold leading-tight text-ink sm:text-5xl">
							{product.name}
						</h2>

						<p className="mt-3 text-xs font-medium uppercase tracking-widest text-ink/40">
							{product.tagline}
						</p>

						<p className="mt-6 text-base leading-relaxed text-ink/70">
							{product.description}
						</p>

						<div className="mt-4 flex items-baseline justify-center md:justify-start gap-2">
							{product.price != null && (
								<span className="text-2xl font-bold text-ink">
									{formatCurrency(product.price, product.currencyCode)}
								</span>
							)}
							{product.originalPrice && (
								<span className="text-sm text-ink/40 line-through">
									{formatCurrency(product.originalPrice, product.currencyCode)}
								</span>
							)}
						</div>

						{specs.length > 0 && (
							<div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
								{specs.map((spec) => (
									<span
										key={spec}
										className="border border-ink/15 px-3 py-1 text-xs font-medium uppercase tracking-wide text-ink/60"
									>
										{spec}
									</span>
								))}
							</div>
						)}

						<div className="mt-8 flex items-center justify-center gap-6 md:justify-start">
							<button
								type="button"
								onClick={() => setSelectedProduct(product)}
								className="border-b border-ink pb-1 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:border-brand hover:text-brand"
							>
								More Info
							</button>
							<button
								type="button"
								disabled={!product.availableForSale}
								onClick={() => addToCart(product, 1)}
								className="bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-brand disabled:cursor-not-allowed disabled:opacity-50"
							>
								Add to Bag
							</button>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
