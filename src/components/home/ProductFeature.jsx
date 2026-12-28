import { useProducts } from "../../context/ProductContext";
import { formatCurrency } from "../../utils/formatCurrency";

// Single product powering every panel in this section.
const calmivaProduct = {
	id: "avyora-calmiva-plus-30ml",
	name: "Calmiva+",
	brand: "Avyora",
	tagline: "Backed by Roots.",
	category: "Best Seller",
	form: "Drop",
	volume: "30 ML",
	keyClaims: ["Crafted with Standardized Herbs"],
	description:
		"Calmiva+ is a botanical drop formulated with standardized herbal extracts traditionally used to support calm and everyday emotional balance. Taken as part of a daily ritual, it's designed to fit easily into your routine, one dropper at a time.",
	benefit: {
		title: "A Ritual, Not a Quick Fix",
		excerpt: "Herbal blends like Calmiva+ are meant to be taken consistently, so their standardized extracts can support your body.",
	},
};

function ProductPanel({ product }) {
	return (
		<div className="flex flex-1 flex-col justify-between bg-[#17371C] p-6 text-white sm:p-8">
			<div>
				<p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
					{product.category}
				</p>

				<div className="mt-5 aspect-[4/3] w-full overflow-hidden bg-white/10">
					<img
						src={`https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEiUxKmfzfVjvE2yYOqDtIrR1Zz9sCHMhkoSxF`}
						alt={product.name}
						className="h-full w-full object-cover"
					/>
				</div>
			</div>
		</div>
	);
}

function BenefitPanel() {
	return (
		<div className="flex flex-1 flex-col justify-between bg-ink p-6 text-white sm:p-8">
			<div>
				<p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
					Brand Philosophy
				</p>
				<h3 className="mt-4 text-xl sm:text-2xl font-semibold leading-snug">
					Thoughtfully Made. Naturally Inspired.
				</h3>
				<p className="mt-3 text-sm leading-relaxed text-white/70 font-light">
					We believe better wellness starts with better choices. That’s why our approach focuses on carefully considered ingredients, purposeful formulations, and clear product information.
				</p>
			</div>

			<a
				href="/about"
				className="mt-6 inline-block w-fit border-b border-white/60 pb-1 text-xs font-semibold uppercase tracking-widest transition-colors hover:border-brand hover:text-brand"
			>
				Learn More
			</a>
		</div>
	);
}

export default function ProductFeature({ product = calmivaProduct }) {
	const { getProduct } = useProducts();
	const liveProduct =
		(getProduct && getProduct("avyora-calmiva-plus-30ml")) ||
		(getProduct && getProduct("calmiva"));
	if (!liveProduct) return null;
	const activeProduct = { ...product, ...liveProduct, benefit: product.benefit };
	const specs = [
		activeProduct.volume,
		activeProduct.form,
		activeProduct.price == null
			? null
			: formatCurrency(activeProduct.price, activeProduct.currencyCode),
	].filter(Boolean);

	return (
		<section className="px-4 py-16 sm:px-8 sm:py-20 lg:px-12">
			<div className="mx-auto grid max-w-7xl grid-cols-1 gap-px overflow-hidden bg-ink/10 lg:grid-cols-3">
				{/* Left: two stacked panels, both Calmiva+ */}
				<div className="flex flex-col gap-px lg:col-span-1">
					<ProductPanel product={activeProduct} />
					<BenefitPanel benefit={activeProduct.benefit} />
				</div>

				{/* Right: image + copy */}
				<div className="grid grid-cols-1 items-center gap-6 bg-white p-8 sm:p-10 md:grid-cols-[1.3fr_1fr] lg:col-span-2 lg:p-10">
					{/* drop.png is transparent with its shadow baked in, so it renders
              at full size with object-contain -- no cropping box, no bg fill
              that would mask the shadow. */}
					<div className="mx-auto w-full max-w-md md:max-w-none">
						<img
							src={`https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE9bn3m467tGE4iKHe0fNRy6jnQMua3DmZgqLc`}
							alt={activeProduct.name}
							className="mx-auto h-auto w-full max-w-sm object-contain md:max-w-none"
						/>
					</div>

					<div className="mx-auto max-w-xl text-center md:mx-0 md:text-left">
						<div className="mb-5 flex items-center justify-center gap-4 md:justify-start">
							<span className="h-px w-8 bg-ink/30" />
							<span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
								{activeProduct.category}
							</span>
						</div>

						<h2 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">
							{activeProduct.name}
						</h2>

						<p className="mt-3 text-xs font-medium uppercase tracking-widest text-ink/40">
							{activeProduct.tagline}
						</p>

						<p className="mt-6 text-base leading-relaxed text-ink/70">
							{activeProduct.description}
						</p>

						{specs.length > 0 && (
							<div className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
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

						<div className="mt-8 flex items-center justify-center gap-8 md:justify-start">
							<a
								href={`/products/${product.id}`}
								className="border-b border-ink pb-1 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:border-brand hover:text-brand"
							>
								More Info
							</a>
							<a
								href={`/products/${product.id}`}
								className="border-b border-ink pb-1 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:border-brand hover:text-brand"
							>
								Shop Now
							</a>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
