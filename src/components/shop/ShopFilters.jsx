import { Search, X, ChevronDown } from "lucide-react";

const FILTER_TABS = [
	{ id: "all", label: "All Formulations" },
	{ id: "juices", label: "Juices & Tonics" },
	{ id: "capsules", label: "Capsules" },
	{ id: "drops", label: "Botanical Drops" },
	{ id: "bestsellers", label: "Best Sellers" },
];

export default function ShopFilters({
	selectedCategory,
	onSelectCategory,
	searchQuery,
	onSearchChange,
	sortBy,
	onSortChange,
	totalResults,
}) {
	return (
		<div className="sticky top-[64px] z-30 border-y border-ink/10 bg-white/95 backdrop-blur-md shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]">
			<div className="mx-auto max-w-7xl px-4 py-3 sm:px-8 sm:py-3.5 lg:px-12 space-y-2.5 sm:space-y-3">
				{/* Line 1: Category Filter Pills */}
				<div className="flex items-center gap-2 overflow-x-auto scrollbar-none sm:justify-center border-b border-ink/5 pb-2.5 sm:pb-3">
					{FILTER_TABS.map((cat) => {
						const active = selectedCategory === cat.id;
						return (
							<button
								key={cat.id}
								type="button"
								onClick={() => onSelectCategory(cat.id)}
								className={`whitespace-nowrap rounded-full px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
									active
										? "bg-ink text-white shadow-md border border-ink"
										: "bg-white text-ink/75 border border-ink/20 hover:border-ink/60 hover:text-ink hover:bg-ink/[0.02]"
								}`}
							>
								{cat.label}
							</button>
						);
					})}
				</div>

				{/* Line 2: Search, Sort & Counter Controls */}
				<div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
					{/* Search Bar */}
					<div className="relative flex-1 min-w-[200px] sm:max-w-xs">
						<Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40 pointer-events-none" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => onSearchChange(e.target.value)}
							placeholder="Search remedies..."
							className="w-full rounded-full border border-ink/20 bg-ink/[0.02] py-2 pl-9 pr-9 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
						/>
						{searchQuery && (
							<button
								type="button"
								onClick={() => onSearchChange("")}
								className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink cursor-pointer"
								aria-label="Clear search"
							>
								<X className="h-4 w-4" />
							</button>
						)}
					</div>

					{/* Sort Select & Counter */}
					<div className="flex items-center gap-3">
						<div className="relative min-w-[150px] sm:min-w-[170px]">
							<select
								value={sortBy}
								onChange={(e) => onSortChange(e.target.value)}
								className="w-full appearance-none rounded-full border border-ink/20 bg-white py-2 pl-4 pr-9 text-sm font-medium text-ink transition-colors hover:border-ink/60 focus:border-brand focus:outline-none cursor-pointer"
								aria-label="Sort products"
							>
								<option value="featured">Sort: Featured</option>
								<option value="price-asc">Price: Low to High</option>
								<option value="price-desc">Price: High to Low</option>
								<option value="rating">Top Rated</option>
								<option value="name">Name (A-Z)</option>
							</select>
							<ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
						</div>

						<span className="text-xs font-semibold uppercase tracking-wider text-ink/50 whitespace-nowrap">
							{totalResults} {totalResults === 1 ? "remedy" : "remedies"}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}


