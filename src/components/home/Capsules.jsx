import { ArrowUpRight } from "lucide-react";

import { useProducts } from "../../context/ProductContext";
import { formatCurrency } from "../../utils/formatCurrency";

// Builds the "800 MG · 60 Capsules" / "30 ML · Drop" line under each name
function formatSpec(product) {
	const parts = [];
	if (product.dosage) parts.push(product.dosage);
	if (product.volume) parts.push(product.volume);
	if (product.quantity && product.unit) {
		parts.push(`${product.quantity} ${product.unit}`);
	} else if (product.form) {
		parts.push(product.form);
	}
	return parts.join(" · ");
}

// Minimal, premium-styled closing card: a thin outline box with a centered
// arrow that fills in with the brand color on hover, rather than a photo.
function ExploreMoreCard() {
	return (
		<a href="/shop" className="group flex flex-col">
			<div className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-4 border border-brand bg-brand/5 transition-colors duration-500">
				<span className="flex h-12 w-12 items-center justify-center rounded-full border border-brand bg-brand text-white transition-transform duration-500 group-hover:scale-105">
					<ArrowUpRight className="size-5" />
				</span>
				<span className="text-xs font-semibold uppercase tracking-widest text-brand">
					Explore More
				</span>
			</div>

			<div className="mt-4 space-y-1">
				<p className="text-[11px] font-medium uppercase tracking-widest text-transparent">
					&nbsp;
				</p>
				<h3 className="text-base font-medium text-ink transition-colors group-hover:text-brand">
					View Full Range
				</h3>
				<p className="text-sm text-ink/60">All Capsules</p>
				<p className="text-xs text-transparent pt-0.5">&nbsp;</p>
			</div>
		</a>
	);
}

function ProductCard({ product }) {
	const imgSrc = product.imageUrl?.startsWith("http") || product.imageUrl?.startsWith("/")
		? product.imageUrl
		: `/${product.imageUrl || "2.png"}`;

	return (
		<a href={`/product/${product.id}`} className="group block">
			<div className="aspect-[4/5] w-full overflow-hidden">
				<img
					src={imgSrc}
					alt={product.name}
					className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
				/>
			</div>

			<div className="mt-4 space-y-1">
				<p className="text-[11px] font-medium uppercase tracking-widest text-brand">
					{product.category}
				</p>
				<h3 className="text-base font-medium text-ink transition-colors group-hover:text-brand">
					{product.name}
				</h3>
				<p className="text-sm text-ink/60">{formatSpec(product)}</p>
				<div className="flex items-baseline gap-1.5 pt-0.5 text-xs text-ink/70">
					<span className="font-medium text-ink">
						{product.price == null
							? "Unavailable"
							: formatCurrency(product.price, product.currencyCode)}
					</span>
					{product.originalPrice && product.originalPrice > product.price && (
						<span className="text-[11px] text-ink/35 line-through">
							{formatCurrency(product.originalPrice, product.currencyCode)}
						</span>
					)}
				</div>
			</div>
		</a>
	);
}

export default function Capsules() {
	const { products } = useProducts();
	const capsuleProducts = products.filter(
		(p) => p.categoryKey === "capsules" || p.form === "Capsules"
	);
	const displayList = capsuleProducts;

	return (
		<section className="px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
			<div className="mx-auto max-w-7xl">
				{/* Header row */}
				<div className="mb-8 flex items-center justify-between sm:mb-10">
					<div>
						<h2 className="text-2xl font-semibold text-ink sm:text-3xl">
							New Arrivals - Capsules
						</h2>
						<p className="mt-1 text-sm text-ink/50">
							Backed by Roots. Crafted with standardized herbs.
						</p>
					</div>

					<a
						href="/shop"
						className="shrink-0 border border-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:border-brand hover:bg-brand hover:text-white"
					>
						View More
					</a>
				</div>

				{/* Product grid */}
				<div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
					{displayList.map((product) => (
						<ProductCard key={product.id} product={product} />
					))}
					<ExploreMoreCard />
				</div>
			</div>
		</section>
	);
}
