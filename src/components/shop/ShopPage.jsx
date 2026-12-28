import { useState, useMemo, useRef } from "react";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";
import { Search, X, ChevronDown, RotateCcw, AlertCircle, RefreshCw } from "lucide-react";
import { useProducts } from "../../context/ProductContext";
import ShopHero from "./ShopHero";
import ProductCard from "./ProductCard";
import NewsletterSignup from "../home/Newlettersignup";

const COLLECTIONS = [
	{ id: "all", label: "All Collections" },
	{ id: "juices", label: "Juices & Tonics" },
	{ id: "capsules", label: "Herbal Capsules" },
	{ id: "drops", label: "Botanical Drops" },
	{ id: "bestsellers", label: "Best Sellers" },
];

export default function ShopPage({ initialCategory = "all" }) {
	const { products, collections, loading, error, refreshProducts } = useProducts();
	const { collectionHandle } = useParams();
	const [searchParams, setSearchParams] = useSearchParams();
	const navigate = useNavigate();
	const selectedCategory =
		searchParams.get("category") || collectionHandle || initialCategory;
	const urlSearch = searchParams.get("search") || "";
	const searchQuery = urlSearch;
	const [sortBy, setSortBy] = useState("featured");
	const gridRef = useRef(null);
	const collectionFilters = useMemo(() => {
		const existingHandles = new Set(COLLECTIONS.map((collection) => collection.id));
		return [
			...COLLECTIONS,
			...collections
				.filter((collection) => !existingHandles.has(collection.handle))
				.map((collection) => ({
					id: collection.handle,
					label: collection.title,
				})),
		];
	}, [collections]);

	function handleCategoryChange(catId) {
		const newParams = new URLSearchParams(searchParams);
		if (catId === "all") {
			newParams.delete("category");
		} else {
			newParams.set("category", catId);
		}
		if (catId === "all" && collectionHandle) {
			navigate(`/shop${newParams.toString() ? `?${newParams}` : ""}`);
			return;
		}
		setSearchParams(newParams);

		if (gridRef.current) {
			gridRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
		}
	}

	function handleSearchChange(value) {
		const newParams = new URLSearchParams(searchParams);
		if (value.trim()) newParams.set("search", value);
		else newParams.delete("search");
		setSearchParams(newParams, { replace: true });
	}

	function handleResetFilters() {
		const newParams = new URLSearchParams(searchParams);
		newParams.delete("category");
		newParams.delete("search");
		if (collectionHandle) navigate("/shop");
		else setSearchParams(newParams);
	}

	// Filter & Sort Logic
	const filteredProducts = useMemo(() => {
		let list = [...products];

		// Category filter
		if (selectedCategory === "juices") {
			list = list.filter((p) => p.categoryKey === "juices");
		} else if (selectedCategory === "capsules") {
			list = list.filter((p) => p.categoryKey === "capsules");
		} else if (selectedCategory === "drops") {
			list = list.filter((p) => p.categoryKey === "drops");
		} else if (selectedCategory === "bestsellers") {
			list = list.filter((p) => p.isBestSeller);
		} else if (selectedCategory !== "all") {
			list = list.filter((product) =>
				product.collections?.some(
					(collection) => collection.handle === selectedCategory,
				),
			);
		}

		// Search query
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			list = list.filter(
				(p) =>
					p.name.toLowerCase().includes(q) ||
					p.category.toLowerCase().includes(q) ||
					p.description.toLowerCase().includes(q) ||
					(p.form && p.form.toLowerCase().includes(q)) ||
					(p.collections || []).some((collection) =>
						collection.title.toLowerCase().includes(q),
					) ||
					(p.variants || []).some(
						(variant) =>
							variant.title.toLowerCase().includes(q) ||
							variant.sku?.toLowerCase().includes(q) ||
							(variant.selectedOptions || []).some(
								(option) =>
									option.name.toLowerCase().includes(q) ||
									option.value.toLowerCase().includes(q),
							),
					)
			);
		}

		// Sorting
		if (sortBy === "price-asc") {
			list.sort((a, b) => a.price - b.price);
		} else if (sortBy === "price-desc") {
			list.sort((a, b) => b.price - a.price);
		} else if (sortBy === "rating") {
			list.sort((a, b) => b.rating - a.rating);
		} else if (sortBy === "name") {
			list.sort((a, b) => a.name.localeCompare(b.name));
		}

		return list;
	}, [products, selectedCategory, searchQuery, sortBy]);

	const isFiltered = selectedCategory !== "all" || searchQuery.trim() !== "";

	return (
		<div className="min-h-screen bg-white ">
			{/* Banner left as it is */}
			<ShopHero />

			{/* Main Catalog Area matching the design */}
			<section className="mx-auto max-w-7xl px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
				{/* Top Header Section */}
				<div ref={gridRef} className="mb-10 sm:mb-14 scroll-mt-24">
					<h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl md:text-5xl">
						Explore Our Shop
					</h2>
					<p className="mt-2 text-xs sm:text-sm text-ink/60 tracking-wide">
						Pure botanical remedies | Standardized herbal extracts | Crafted for you
					</p>
				</div>

				{/* Two-Column Layout: Left Sidebar + Right 3-Column Product Grid */}
				<div className="grid grid-cols-1 gap-10 lg:grid-cols-[200px_1fr] xl:grid-cols-[230px_1fr] lg:gap-14">
					{/* Left Sticky Sidebar */}
					<aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
						{/* Search by product */}
						<div>
							<h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
								Search By Product
							</h3>
							<div className="relative">
								<Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/40 pointer-events-none" />
								<input
									type="text"
									value={searchQuery}
									onChange={(e) => handleSearchChange(e.target.value)}
									placeholder="Search..."
									className="w-full rounded-none border border-transparent bg-[#f6f6f6] py-2 pl-8 pr-7 text-xs text-ink placeholder:text-ink/40 transition-colors focus:border-ink/20 focus:bg-white focus:outline-none"
								/>
								{searchQuery && (
									<button
										type="button"
										onClick={() => {
											handleSearchChange("");
										}}
										className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink cursor-pointer"
										aria-label="Clear search"
									>
										<X className="h-3 w-3" />
									</button>
								)}
							</div>
						</div>

						{/* Collections */}
						<div>
							<h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
								Collections
							</h3>
							<ul className="space-y-2.5">
								{collectionFilters.map((col) => {
									const active = selectedCategory === col.id;
									return (
										<li key={col.id}>
											<button
												type="button"
												onClick={() => handleCategoryChange(col.id)}
												className={`group flex w-full items-center gap-2.5 text-left text-xs sm:text-[13px] transition-colors cursor-pointer ${active
														? "font-semibold text-ink"
														: "text-ink/65 hover:text-ink"
													}`}
											>
												{/* Radio circle indicator */}
												<span
													className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border transition-all ${active
															? "border-ink bg-white"
															: "border-ink/30 group-hover:border-ink/60"
														}`}
												>
													{active && (
														<span className="h-1.5 w-1.5 rounded-full bg-ink" />
													)}
												</span>
												<span>{col.label}</span>
											</button>
										</li>
									);
								})}
							</ul>
						</div>

						{/* Sort Controls */}
						<div>
							<h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
								Sort By
							</h3>
							<div className="relative">
								<select
									value={sortBy}
									onChange={(e) => setSortBy(e.target.value)}
									className="w-full appearance-none rounded-none border border-transparent bg-[#f6f6f6] py-2 pl-3 pr-8 text-xs text-ink transition-colors focus:border-ink/20 focus:bg-white focus:outline-none cursor-pointer"
								>
									<option value="featured">Featured</option>
									<option value="price-asc">Price: Low to High</option>
									<option value="price-desc">Price: High to Low</option>
									<option value="rating">Top Rated</option>
									<option value="name">Name (A-Z)</option>
								</select>
								<ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/40" />
							</div>
						</div>

						{/* Active Filter Reset */}
						{isFiltered && (
							<div className="pt-2 border-t border-ink/10">
								<button
									type="button"
									onClick={handleResetFilters}
									className="flex items-center gap-1.5 text-xs text-brand hover:text-brand-dark cursor-pointer font-medium"
								>
									<RotateCcw className="h-3 w-3" />
									<span>Reset all filters</span>
								</button>
							</div>
						)}
					</aside>

					{/* Right 3-Column Product Grid */}
					<main className="min-h-[50vh]">
						{error && (
							<div
								role="alert"
								className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800"
							>
								<span className="flex items-center gap-2">
									<AlertCircle className="h-4 w-4 shrink-0" />
									{products.length
										? "The catalog could not be refreshed. Showing the last loaded products."
										: error}
								</span>
								<button
									type="button"
									onClick={() => refreshProducts({ force: true })}
									className="inline-flex items-center gap-1.5 font-semibold hover:underline"
								>
									<RefreshCw className="h-3.5 w-3.5" />
									Retry
								</button>
							</div>
						)}
						{loading && !products.length ? (
							<p className="py-12 text-center text-xs text-ink/50" role="status">
								Loading products…
							</p>
						) : filteredProducts.length > 0 ? (
							<div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 sm:gap-x-7 sm:gap-y-12">
								{filteredProducts.map((product) => (
									<ProductCard key={product.id} product={product} />
								))}
							</div>
						) : (
							<div className="flex flex-col items-center justify-center py-20 text-center">
								<p className="text-base font-medium text-ink">
									No products found
								</p>
								<p className="mt-1 text-xs text-ink/50 max-w-sm">
									Try adjusting your search query or selecting a different collection.
								</p>
								<button
									type="button"
									onClick={handleResetFilters}
									className="mt-5 border border-ink px-5 py-2 text-xs font-semibold uppercase tracking-widest text-ink hover:bg-brand hover:border-brand hover:text-white transition-colors cursor-pointer"
								>
									View All Products
								</button>
							</div>
						)}
					</main>
				</div>
			</section>

			{/* Newsletter Section */}
			<NewsletterSignup />
		</div>
	);
}


