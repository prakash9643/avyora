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

function ProductCard({ product }) {
	const imgSrc = product.imageUrl?.startsWith("http") || product.imageUrl?.startsWith("/")
		? product.imageUrl
		: `/${product.imageUrl || "4.jpg"}`;

	return (
		<a href={`/product/${product.id}`} className="group block">
			<div className="aspect-[4/5] w-full overflow-hidden bg-ink/5">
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

export default function NewArrivals() {
	const { products, collections } = useProducts();
	const juicesCollectionHandle = collections.find(
		(collection) =>
			collection.title
				?.toLowerCase()
				.replace(/&/g, "and")
				.replace(/[^a-z0-9]+/g, " ")
				.trim() === "juices and tonics",
	)?.handle;
	const displayList = juicesCollectionHandle
		? products.filter((product) =>
				product.collections?.some(
					(collection) => collection.handle === juicesCollectionHandle,
				),
			)
		: [];
	return (
		<section className="px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
			<div className="mx-auto max-w-7xl">
				{/* Header row */}
				<div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:mb-10">
					<div className="max-w-2xl">
						<h2 className="text-2xl font-semibold text-ink sm:text-3xl">
							Wellness Made for Your Everyday
						</h2>
						<p className="mt-2 text-sm text-ink/65 leading-relaxed">
							Explore Avyora’s range of botanical formulations created for different wellness needs, from everyday balance and digestive support to active living and overall wellbeing.
						</p>
					</div>

					<a
						href="/shop"
						className="shrink-0 self-start md:self-auto border border-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:border-brand hover:bg-brand hover:text-white"
					>
						Explore Our Products
					</a>
				</div>

				{/* Product grid */}
				<div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
					{displayList.map((product) => (
						<ProductCard key={product.id} product={product} />
					))}
				</div>
			</div>
		</section>
	);
}
