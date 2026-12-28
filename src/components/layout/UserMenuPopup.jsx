import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
	LogIn,
	UserPlus,
	User,
	LogOut,
	CheckCircle2,
	ChevronRight,
	ShieldCheck,
	LayoutDashboard,
	Phone,
	MapPin,
	Mail,
	Package,
	Truck,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";

export default function UserMenuPopup({ isOpen, onClose }) {
	const { user, isAuthenticated, isAdmin, logout } = useAuth();
	const menuRef = useRef(null);
	const navigate = useNavigate();

	useEffect(() => {
		function handleClickOutside(event) {
			if (menuRef.current && !menuRef.current.contains(event.target)) {
				onClose();
			}
		}

		function handleKeyDown(event) {
			if (event.key === "Escape") {
				onClose();
			}
		}

		if (isOpen) {
			document.addEventListener("mousedown", handleClickOutside);
			document.addEventListener("keydown", handleKeyDown);
		}

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	const handleLogout = () => {
		logout();
		onClose();
		navigate("/");
	};

	const displayName =
		user?.name ||
		[user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
		"Valued Member";
	const initial = displayName.charAt(0).toUpperCase() || "A";

	return (
		<div
			ref={menuRef}
			className="absolute -right-24 top-full mt-3 w-[calc(100vw-2rem)] max-w-80 sm:right-0 sm:w-84 sm:max-w-none rounded-2xl bg-white p-3 shadow-2xl ring-1 ring-ink/10 z-50 animate-in fade-in zoom-in-95 duration-150"
			role="menu"
			aria-orientation="vertical"
			aria-label="User Account Menu"
		>
			{isAuthenticated && user ? (
				/* Logged-in state */
				<div>
					{/* User Header Profile Card */}
					<div className="rounded-xl bg-ink/[0.03] border border-ink/5 p-3.5 mb-2">
						<div className="flex items-start gap-3">
							<div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand/25 to-brand/10 text-brand-dark font-bold text-base border border-brand/20 shadow-xs">
								{initial}
								{isAdmin && (
									<span
										title="Admin User"
										className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs"
									>
										<ShieldCheck className="h-2.5 w-2.5" />
									</span>
								)}
							</div>

							<div className="min-w-0 flex-1">
								<div className="flex items-center justify-between gap-1">
									<p className="text-xs font-bold text-ink truncate">
										{displayName}
									</p>
									{isAdmin ? (
										<span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-800 border border-amber-500/25 shrink-0">
											Admin
										</span>
									) : (
										<span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2 py-0.5 text-[9px] font-semibold text-brand-dark shrink-0">
											Member
										</span>
									)}
								</div>

								<div className="mt-1 flex items-center gap-1.5 text-[11px] text-ink/60 truncate">
									<Mail className="h-3 w-3 shrink-0 text-ink/40" />
									<span className="truncate">{user.email}</span>
								</div>

								{user.phone && (
									<div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink/60 truncate">
										<Phone className="h-3 w-3 shrink-0 text-ink/40" />
										<span className="truncate">{user.phone}</span>
									</div>
								)}

								{user.shippingAddress?.city && (
									<div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink/60 truncate">
										<MapPin className="h-3 w-3 shrink-0 text-ink/40" />
										<span className="truncate">
											{user.shippingAddress.city}
											{user.shippingAddress.state ? `, ${user.shippingAddress.state}` : ""}
										</span>
									</div>
								)}
							</div>
						</div>
					</div>

					{/* Menu Actions */}
					<div className="py-1 space-y-1">
						{/* Admin Panel Button (Visible ONLY for admin role) */}
						{isAdmin && (
							<Link
								to="/admin"
								onClick={onClose}
								className="group flex items-center justify-between rounded-xl px-3 py-2.5 bg-gradient-to-r from-amber-500/15 via-brand/10 to-transparent border border-amber-500/25 text-amber-950 font-medium transition-all hover:from-amber-500/25 hover:border-amber-500/40"
							>
								<span className="flex items-center gap-2.5 text-xs font-semibold">
									<div className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-600 text-white shadow-xs">
										<LayoutDashboard className="h-3.5 w-3.5" />
									</div>
									<span>Admin Panel</span>
								</span>
								<span className="rounded bg-amber-600 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
									Manage
								</span>
							</Link>
						)}

						<Link
							to="/orders"
							onClick={onClose}
							className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-brand/10 hover:text-brand-dark"
						>
							<span className="flex items-center gap-2.5">
								<Package className="h-4 w-4 text-brand" />
								<span>My Orders & Tracking</span>
							</span>
							<ChevronRight className="h-3.5 w-3.5 text-ink/30" />
						</Link>

						<Link
							to="/cart"
							onClick={onClose}
							className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-brand/10 hover:text-brand-dark"
						>
							<span className="flex items-center gap-2.5">
								<CheckCircle2 className="h-4 w-4 text-brand" />
								<span>My Cart & Checkout</span>
							</span>
							<ChevronRight className="h-3.5 w-3.5 text-ink/30" />
						</Link>

						<button
							type="button"
							onClick={handleLogout}
							className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 cursor-pointer"
						>
							<span className="flex items-center gap-2.5">
								<LogOut className="h-4 w-4" />
								<span>Sign Out</span>
							</span>
						</button>
					</div>

					<div className="mt-1 border-t border-ink/5 pt-2 px-3 pb-1">
						<div className="flex items-center justify-between text-[11px] text-ink/40">
							<span>Want to switch?</span>
							<div className="flex gap-2">
								<Link
									to="/login"
									onClick={onClose}
									className="text-brand hover:underline font-medium"
								>
									Login
								</Link>
								<span>•</span>
								<Link
									to="/register"
									onClick={onClose}
									className="text-brand hover:underline font-medium"
								>
									Register
								</Link>
							</div>
						</div>
					</div>
				</div>
			) : (
				/* Logged-out state: 2 Options (Login & Register) + Track Order */
				<div>
					{/* Header Greeting */}
					<div className="border-b border-ink/10 px-3.5 py-3">
						<div className="flex items-center gap-2">
							<div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand/10 text-brand">
								<User className="h-4 w-4" />
							</div>
							<div>
								<h3 className="text-xs font-semibold uppercase tracking-wider text-ink">
									Avyora Member Account
								</h3>
								<p className="text-[11px] text-ink/50">
									Manage your orders & holistic wellness
								</p>
							</div>
						</div>
					</div>

					{/* 2 Primary Options */}
					<div className="p-1.5 space-y-1.5">
						{/* Option 1: Login */}
						<Link
							to="/login"
							onClick={onClose}
							className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-brand/10 cursor-pointer"
						>
							<div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-white group-hover:bg-brand transition-colors">
								<LogIn className="h-4 w-4" />
							</div>
							<div className="flex-1 min-w-0">
								<div className="flex items-center justify-between">
									<span className="text-xs font-semibold text-ink group-hover:text-brand-dark">
										Log In
									</span>
									<span className="text-[10px] font-medium uppercase tracking-wider text-brand">
										Existing
									</span>
								</div>
								<p className="text-[11px] text-ink/50 mt-0.5 leading-snug">
									Sign in to your account and reorder botanicals
								</p>
							</div>
						</Link>

						{/* Option 2: Register */}
						<Link
							to="/register"
							onClick={onClose}
							className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-brand/10 cursor-pointer"
						>
							<div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ink/20 bg-ink/5 text-ink group-hover:bg-brand group-hover:border-brand group-hover:text-white transition-colors">
								<UserPlus className="h-4 w-4" />
							</div>
							<div className="flex-1 min-w-0">
								<div className="flex items-center justify-between">
									<span className="text-xs font-semibold text-ink group-hover:text-brand-dark">
										Register
									</span>
									<span className="rounded bg-brand/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-dark">
										15% Off
									</span>
								</div>
								<p className="text-[11px] text-ink/50 mt-0.5 leading-snug">
									Create a new account for perks & personalized health
								</p>
							</div>
						</Link>

						{/* Option 3: Track Order (Quick Lookup) */}
						<Link
							to="/orders"
							onClick={onClose}
							className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-brand/10 hover:text-brand-dark border-t border-ink/5 mt-1"
						>
							<span className="flex items-center gap-2.5">
								<Truck className="h-4 w-4 text-brand" />
								<span>Track an Order Directly</span>
							</span>
							<ChevronRight className="h-3.5 w-3.5 text-ink/30" />
						</Link>
					</div>

					{/* Benefit badge */}
					<div className="mt-1 border-t border-ink/5 bg-ink/[0.02] p-2.5 rounded-b-xl flex items-center gap-2 text-[11px] text-ink/60">
						<CheckCircle2 className="h-3.5 w-3.5 text-brand shrink-0" />
						<span>Members enjoy free delivery over ₹999</span>
					</div>
				</div>
			)}
		</div>
	);
}
