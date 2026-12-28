import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, Star, ArrowRight, Sparkles } from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import { formatCurrency } from "../../utils/formatCurrency";

const POPULAR_TAGS = [
	{ label: "Blood Sugar (DB+)", query: "gluvora" },
	{ label: "Heart Vitality (HRT+)", query: "hrt" },
	{ label: "Herbal Capsules", query: "capsules" },
	{ label: "Botanical Drops", query: "drops" },
	{ label: "Juices & Tonics", query: "juice" },
	{ label: "Best Sellers", query: "best" },
];

export default function SearchModal({ isOpen, onClose }) {
	const { products } = useProducts();
	const [query, setQuery] = useState("");
	const inputRef = useRef(null);
	const navigate = useNavigate();

	useEffect(() => {
		if (isOpen) {
			// Auto focus input on open
			setTimeout(() => {
				inputRef.current?.focus();
			}, 100);
			document.body.style.overflow = "hidden";
		} else {
			document.body.style.overflow = "";
			setQuery("");
		}

		return () => {
			document.body.style.overflow = "";
		};
	}, [isOpen]);

	// Filter products
	const results = useMemo(() => {
		const cleanQuery = query.trim().toLowerCase();
		if (!cleanQuery) return [];

		return products.filter((product) => {
			const nameMatch = product.name.toLowerCase().includes(cleanQuery);
			const categoryMatch = product.category?.toLowerCase().includes(cleanQuery);
			const descMatch = product.description?.toLowerCase().includes(cleanQuery);
			const formMatch = product.form?.toLowerCase().includes(cleanQuery);
			const tagMatch = product.tagline?.toLowerCase().includes(cleanQuery);
			const isBestSellerMatch = cleanQuery.includes("best") && product.isBestSeller;
			const collectionMatch = (product.collections || []).some((collection) =>
				collection.title.toLowerCase().includes(cleanQuery),
			);
			const variantMatch = (product.variants || []).some(
				(variant) =>
					variant.title.toLowerCase().includes(cleanQuery) ||
					variant.sku?.toLowerCase().includes(cleanQuery) ||
					(variant.selectedOptions || []).some(
						(option) =>
							option.name.toLowerCase().includes(cleanQuery) ||
							option.value.toLowerCase().includes(cleanQuery),
					),
			);

			return nameMatch || categoryMatch || descMatch || formMatch || tagMatch || isBestSellerMatch || collectionMatch || variantMatch;
		}).slice(0, 6); // Top 6 quick results
	}, [query]);

	// Submit search to shop page
	const handleSubmitSearch = (searchTerm = query) => {
		const term = searchTerm.trim();
		if (!term) return;
		onClose();
		navigate(`/shop?search=${encodeURIComponent(term)}`);
	};

	const handleKeyDown = (e) => {
		if (e.key === "Escape") {
			onClose();
		} else if (e.key === "Enter" && query.trim()) {
			handleSubmitSearch(query);
		}
	};

	const handleProductClick = (product) => {
		onClose();
		navigate(`/product/${product.id}`);
	};

	if (!isOpen) return null;

	return (
		<div
			className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 md:p-10"
			role="dialog"
			aria-modal="true"
			aria-label="Search remedies"
		>
			{/* Backdrop */}
			<div
				className="fixed inset-0 bg-ink/60 backdrop-blur-sm transition-opacity duration-300"
				onClick={onClose}
			/>

			{/* Modal container */}
			<div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-ink/10 transition-all">
				{/* Top Search Input Bar */}
				<div className="flex items-center border-b border-ink/10 px-5 py-4 sm:px-6">
					<Search className="h-5 w-5 text-brand shrink-0" />
					<input
						ref={inputRef}
						type="text"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						onKeyDown={handleKeyDown}
						placeholder="Search authentic Ayurvedic remedies, tonics, capsules..."
						className="ml-3.5 flex-1 text-sm sm:text-base text-ink placeholder:text-ink/40 focus:outline-none bg-transparent"
					/>
					{query ? (
						<button
							type="button"
							onClick={() => setQuery("")}
							className="rounded-full p-1.5 text-ink/40 hover:bg-ink/5 hover:text-ink transition-colors cursor-pointer mr-1"
							aria-label="Clear search"
						>
							<X className="h-4 w-4" />
						</button>
					) : null}
					<button
						type="button"
						onClick={onClose}
						className="ml-1 rounded-lg border border-ink/10 px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-ink/50 hover:bg-ink/5 hover:text-ink transition-colors cursor-pointer"
					>
						ESC
					</button>
				</div>

				{/* Quick tags suggestions */}
				<div className="border-b border-ink/5 bg-ink/[0.02] px-5 py-2.5 sm:px-6">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-[11px] font-semibold uppercase tracking-wider text-ink/40">
							Trending:
						</span>
						{POPULAR_TAGS.map((tag) => (
							<button
								key={tag.label}
								type="button"
								onClick={() => {
									setQuery(tag.query);
									inputRef.current?.focus();
								}}
								className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-xs text-ink/75 transition-colors hover:border-brand hover:text-brand-dark cursor-pointer"
							>
								{tag.label}
							</button>
						))}
					</div>
				</div>

				{/* Results / Empty state */}
				<div className="max-h-[60vh] overflow-y-auto px-5 py-4 sm:px-6">
					{query.trim() === "" ? (
						<div className="py-8 text-center">
							<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-brand">
								<Sparkles className="h-6 w-6" />
							</div>
							<h3 className="mt-3 text-sm font-semibold text-ink">
								Explore Pure Herbal Formulations
							</h3>
							<p className="mt-1 text-xs text-ink/50 max-w-sm mx-auto">
								Search for standardized herbs like Arjuna, Jamun, Karela, or browse by health focus.
							</p>
						</div>
					) : results.length > 0 ? (
						<div>
							<div className="mb-2 flex items-center justify-between text-xs text-ink/50 font-medium">
								<span>Products ({results.length})</span>
								<span>Click to view details</span>
							</div>

							<div className="divide-y divide-ink/5">
								{results.map((product) => (
									<div
										key={product.id}
										onClick={() => handleProductClick(product)}
										className="group flex items-center gap-4 py-3 px-2 rounded-xl transition-colors hover:bg-brand/5 cursor-pointer"
									>
										<div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-ink/5 border border-ink/10">
											<img
												src={product.imageUrl?.startsWith("http") || product.imageUrl?.startsWith("/") ? product.imageUrl : `/${product.imageUrl || "4.jpg"}`}
												alt={product.name}
												className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
											/>
										</div>

										<div className="flex-1 min-w-0">
											<div className="flex items-center gap-2">
												<h4 className="text-sm font-semibold text-ink group-hover:text-brand-dark truncate transition-colors">
													{product.name}
												</h4>
												{product.isBestSeller && (
													<span className="rounded bg-ink px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
														Bestseller
													</span>
												)}
											</div>
											<p className="text-xs text-ink/50 truncate">
												{product.category} • {product.volume || product.dosage || product.form}
											</p>
											<div className="mt-0.5 flex items-center gap-1 text-[11px] text-ink/60">
												<Star className="h-3 w-3 fill-brand text-brand" />
												<span>{product.rating || 4.9}</span>
											</div>
										</div>

										<div className="text-right shrink-0">
											<span className="text-sm font-bold text-ink">
												{formatCurrency(product.price, product.currencyCode)}
											</span>
											<span className="block text-[11px] font-medium text-brand">
												View &rarr;
											</span>
										</div>
									</div>
								))}
							</div>

							{/* Button to see full catalog filtered */}
							<div className="mt-4 pt-3 border-t border-ink/10 flex items-center justify-between">
								<span className="text-xs text-ink/60">
									Showing top {results.length} botanical matches
								</span>
								<button
									type="button"
									onClick={() => handleSubmitSearch(query)}
									className="flex items-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand cursor-pointer"
								>
									<span>View all in Shop</span>
									<ArrowRight className="h-3.5 w-3.5" />
								</button>
							</div>
						</div>
					) : (
						<div className="py-10 text-center">
							<p className="text-sm font-medium text-ink">
								No botanical remedies found for "{query}"
							</p>
							<p className="mt-1 text-xs text-ink/50">
								Try checking spelling or use broader search terms.
							</p>
							<button
								type="button"
								onClick={() => {
									onClose();
									navigate("/shop");
								}}
								className="mt-4 inline-block border border-ink px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink hover:bg-ink hover:text-white transition-colors cursor-pointer"
							>
								Browse All Shop Products
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
