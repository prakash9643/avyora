import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Menu, X, ShoppingBag, User, ShieldCheck, LayoutDashboard, LogOut, Package, Truck } from "lucide-react";
import { useCart } from "../../context/useCart";
import { useAuth } from "../../context/useAuth";
import SearchModal from "./SearchModal";
import UserMenuPopup from "./UserMenuPopup";

const NAV_LINKS = [
	{ label: "Home", to: "/" },
	{ label: "Shop", to: "/shop" },
	{ label: "About", to: "/about" },
	{ label: "Support", to: "/support" },
	{ label: "Blog", to: "/blog" },
];

function NavLink({ label, to, active, className = "" }) {
	return (
		<Link
			to={to}
			className={`group relative text-[15px] font-normal transition-colors cursor-pointer ${
				active
					? "text-brand-dark"
					: "text-ink/80 hover:text-brand-dark"
			} ${className}`}
		>
			{label}
			<span
				className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-brand-dark transition-transform duration-300 ease-out ${
					active
						? "scale-x-100"
						: "scale-x-0 group-hover:scale-x-100"
				}`}
			/>
		</Link>
	);
}

export default function Header() {
	const [menuOpen, setMenuOpen] = useState(false);
	const [isSearchOpen, setIsSearchOpen] = useState(false);
	const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

	const { cartCount, setIsCartOpen } = useCart();
	const { user, isAuthenticated, isAdmin, logout } = useAuth();
	const location = useLocation();

	// Close popups on navigation
	useEffect(() => {
		setIsUserMenuOpen(false);
		setMenuOpen(false);
	}, [location.pathname]);

	// Global shortcut for search (Ctrl+K, Cmd+K, or '/')
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (
				(e.key === "k" && (e.metaKey || e.ctrlKey)) ||
				(e.key === "/" &&
					document.activeElement?.tagName !== "INPUT" &&
					document.activeElement?.tagName !== "TEXTAREA")
			) {
				e.preventDefault();
				setIsSearchOpen(true);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	const isShopActive = location.pathname.startsWith("/shop");
	const isAboutActive = location.pathname.startsWith("/about");
	const isSupportActive = location.pathname.startsWith("/support");
	const isBlogActive = location.pathname.startsWith("/blog");
	const isHomeActive = location.pathname === "/" && !location.hash;

	return (
		<>
			<header className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-white/85 backdrop-blur-md">
				<div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-8 py-3.5 sm:py-4">
					{/* Brand */}
					<Link
						to="/"
						className="flex items-center gap-2.5 text-ink cursor-pointer focus:outline-none"
					>
						<img
							src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEyWANoBQSrsGLNkHF3O6uZ1YK7bWyezajUAX2"
							alt="Avyora Logo"
							className="w-24 sm:w-28"
						/>
					</Link>

					{/* Desktop nav */}
					<nav className="hidden items-center gap-8 md:flex">
						{NAV_LINKS.map((item) => {
							const isActive =
								(item.to === "/shop" && isShopActive) ||
								(item.to === "/about" && isAboutActive) ||
								(item.to === "/support" && isSupportActive) ||
								(item.to === "/blog" && isBlogActive) ||
								(item.to === "/" && isHomeActive);

							return (
								<NavLink
									key={item.label}
									to={item.to}
									label={item.label}
									active={isActive}
								/>
							);
						})}
					</nav>

					{/* Right side: search + user icon + cart + mobile toggle */}
					<div className="flex items-center gap-1.5 sm:gap-2">
						{/* Search button - opens interactive search modal */}
						<button
							type="button"
							onClick={() => setIsSearchOpen(true)}
							aria-label="Search remedies and products"
							className="rounded-full p-2 text-ink transition-colors hover:bg-brand/10 hover:text-brand-dark cursor-pointer"
							title="Search (Press / or Ctrl+K)"
						>
							<Search className="h-5 w-5" strokeWidth={2} />
						</button>

						{/* User account icon with popup menu */}
						<div className="relative">
							<button
								type="button"
								onClick={() => setIsUserMenuOpen((prev) => !prev)}
								aria-label="Account options"
								aria-haspopup="true"
								aria-expanded={isUserMenuOpen}
								className={`relative rounded-full p-2 transition-colors cursor-pointer ${
									isUserMenuOpen
										? "bg-brand/15 text-brand-dark"
										: "text-ink hover:bg-brand/10 hover:text-brand-dark"
								}`}
								title={isAuthenticated ? user?.name : "Login / Register"}
							>
								<User className="h-5 w-5" strokeWidth={2} />
								{isAuthenticated && (
									<span className="absolute bottom-1 right-1 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
								)}
							</button>

							{/* User Menu Popup */}
							<UserMenuPopup
								isOpen={isUserMenuOpen}
								onClose={() => setIsUserMenuOpen(false)}
							/>
						</div>

						{/* Cart button */}
						<button
							type="button"
							aria-label={`View Cart with ${cartCount} items`}
							onClick={() => setIsCartOpen(true)}
							className="relative rounded-full p-2 text-ink transition-colors hover:bg-brand/10 hover:text-brand-dark cursor-pointer"
						>
							<ShoppingBag className="h-5 w-5" strokeWidth={2} />
							{cartCount > 0 && (
								<span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white shadow-xs">
									{cartCount}
								</span>
							)}
						</button>

						{/* Mobile menu toggle */}
						<button
							type="button"
							aria-label={menuOpen ? "Close menu" : "Open menu"}
							onClick={() => setMenuOpen((open) => !open)}
							className="rounded-full p-2 text-ink transition-colors hover:bg-brand/10 hover:text-brand-dark md:hidden cursor-pointer"
						>
							{menuOpen ? (
								<X className="h-5 w-5" strokeWidth={2} />
							) : (
								<Menu className="h-5 w-5" strokeWidth={2} />
							)}
						</button>
					</div>
				</div>

				{/* Mobile nav */}
				{menuOpen && (
					<nav className="flex flex-col gap-1 border-t border-ink/10 bg-white px-6 py-4 md:hidden">
						{/* Mobile Search Button */}
						<button
							type="button"
							onClick={() => {
								setMenuOpen(false);
								setIsSearchOpen(true);
							}}
							className="flex w-full items-center gap-2.5 rounded-xl bg-ink/5 px-3 py-2.5 text-left text-xs text-ink/70 mb-2 cursor-pointer"
						>
							<Search className="h-4 w-4 text-brand" />
							<span>Search remedies, tonics, capsules...</span>
						</button>

						{NAV_LINKS.map((item) => {
							const isActive =
								(item.to === "/shop" && isShopActive) ||
								(item.to === "/about" && isAboutActive) ||
								(item.to === "/support" && isSupportActive) ||
								(item.to === "/blog" && isBlogActive) ||
								(item.to === "/" && isHomeActive);

							return (
								<Link
									key={item.label}
									to={item.to}
									onClick={() => setMenuOpen(false)}
									className={`rounded-md px-2 py-2.5 text-left text-[15px] font-medium transition-colors ${
										isActive
											? "bg-brand/10 text-brand"
											: "text-ink/80 hover:bg-brand/10 hover:text-brand"
									}`}
								>
									{item.label}
								</Link>
							);
						})}

						{/* Mobile Auth Section */}
						<div className="mt-3 border-t border-ink/10 pt-3">
							{isAuthenticated && user ? (
								<div className="space-y-2">
									<div className="flex items-center justify-between rounded-xl bg-ink/5 p-3">
										<div className="min-w-0 flex-1">
											<div className="flex items-center gap-2">
												<span className="text-xs font-bold text-ink truncate">
													{user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email}
												</span>
												{isAdmin && (
													<span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-800">
														Admin
													</span>
												)}
											</div>
											<p className="text-[11px] text-ink/50 truncate">{user.email}</p>
										</div>
									</div>

									{isAdmin && (
										<Link
											to="/admin"
											onClick={() => setMenuOpen(false)}
											className="flex items-center justify-between rounded-xl bg-amber-500/15 border border-amber-500/25 px-3 py-2.5 text-xs font-semibold text-amber-950"
										>
											<span className="flex items-center gap-2">
												<LayoutDashboard className="h-4 w-4 text-amber-600" />
												<span>Admin Panel</span>
											</span>
											<span className="rounded bg-amber-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
												Portal
											</span>
										</Link>
									)}

									<Link
										to="/orders"
										onClick={() => setMenuOpen(false)}
										className="flex items-center justify-between rounded-xl bg-ink/5 px-3 py-2.5 text-xs font-semibold text-ink hover:bg-brand/10"
									>
										<span className="flex items-center gap-2">
											<Package className="h-4 w-4 text-brand" />
											<span>My Orders & Tracking</span>
										</span>
										<span className="text-[10px] text-ink/40 font-normal">View</span>
									</Link>

									<button
										type="button"
										onClick={() => {
											logout();
											setMenuOpen(false);
										}}
										className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/50 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
									>
										<LogOut className="h-4 w-4" />
										<span>Sign Out</span>
									</button>
								</div>
							) : (
								<div className="space-y-2">
									<div className="grid grid-cols-2 gap-2">
										<Link
											to="/login"
											onClick={() => setMenuOpen(false)}
											className="flex items-center justify-center rounded-xl border border-ink/20 py-2.5 text-xs font-semibold text-ink hover:bg-ink/5"
										>
											Log In
										</Link>
										<Link
											to="/register"
											onClick={() => setMenuOpen(false)}
											className="flex items-center justify-center rounded-xl bg-brand py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
										>
											Register
										</Link>
									</div>
									<Link
										to="/orders"
										onClick={() => setMenuOpen(false)}
										className="flex items-center justify-center gap-2 rounded-xl bg-ink/5 py-2.5 text-xs font-semibold text-ink hover:bg-brand/10"
									>
										<Truck className="h-4 w-4 text-brand" />
										<span>Track an Order</span>
									</Link>
								</div>
							)}
						</div>
					</nav>
				)}
			</header>

			{/* Search Overlay Modal */}
			<SearchModal
				isOpen={isSearchOpen}
				onClose={() => setIsSearchOpen(false)}
			/>
		</>
	);
}


