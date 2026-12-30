import { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
	Package,
	Truck,
	CheckCircle2,
	Clock,
	AlertCircle,
	Search,
	ChevronRight,
	ArrowRight,
	Printer,
	Phone,
	MapPin,
	CreditCard,
	Calendar,
	ShieldCheck,
	Sparkles,
	X,
	RefreshCw,
	MessageCircle,
	ShoppingBag,
	ExternalLink,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { orderApi } from "../../services/api";
import { customerAccountService } from "../../services/shopify/customerAccountService";

const STATUS_CONFIG = {
	pending: {
		label: "Pending",
		badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
		dotClass: "bg-amber-500",
		step: 1,
		description: "Your order is being reviewed and queued for processing.",
	},
	confirmed: {
		label: "Confirmed",
		badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
		dotClass: "bg-emerald-500",
		step: 2,
		description: "Order confirmed and verified. Preparing herbal formulations.",
	},
	processing: {
		label: "Processing",
		badgeClass: "bg-blue-50 text-blue-800 border-blue-200",
		dotClass: "bg-blue-500",
		step: 2,
		description: "Herbal remedies packaged and sanitized for dispatch.",
	},
	shipped: {
		label: "Shipped",
		badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
		dotClass: "bg-indigo-500",
		step: 3,
		description: "Your parcel is on its way via premium courier service.",
	},
	delivered: {
		label: "Delivered",
		badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
		dotClass: "bg-emerald-600",
		step: 4,
		description: "Successfully delivered. Thank you for choosing Avyora!",
	},
	cancelled: {
		label: "Cancelled",
		badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
		dotClass: "bg-rose-500",
		step: 0,
		description: "This order has been cancelled.",
	},
};

const formatDate = (dateString) => {
	if (!dateString) return "Recent";
	try {
		return new Date(dateString).toLocaleDateString("en-IN", {
			day: "numeric",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	} catch {
		return String(dateString);
	}
};

const formatOrderMoney = (amount, order) => {
	const value = Number(amount || 0);
	if (!order?.isShopify) return `₹${value.toLocaleString("en-IN")}`;
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: order.currencyCode || "INR",
		maximumFractionDigits: 2,
	}).format(value);
};

const getDisplayOrderId = (order) => {
	if (!order) return "#ORD";
	if (order.isShopify) {
		const shopifyOrderId = String(order.orderId || order.name || "ORD");
		return shopifyOrderId.startsWith("#") ? shopifyOrderId : `#${shopifyOrderId}`;
	}
	if (order._id) {
		return `#AVY-${String(order._id).slice(-8).toUpperCase()}`;
	}
	return `#${order.orderId || "ORD"}`;
};

function mapShopifyOrder(order) {
	const fulfillmentStatus = order.fulfillmentStatus?.toUpperCase();
	const orderStatus = order.canceledAt
		? "cancelled"
		: fulfillmentStatus === "FULFILLED" ||
				fulfillmentStatus === "PARTIALLY_FULFILLED"
			? "shipped"
			: fulfillmentStatus === "IN_PROGRESS" || fulfillmentStatus === "ON_HOLD"
				? "processing"
				: order.financialStatus === "PAID"
					? "confirmed"
					: "pending";
	const items = order.lineItems?.nodes || [];

	return {
		_id: order.id,
		orderId: order.name || order.orderNumber,
		isShopify: true,
		customerName: order.shippingAddress?.name || "",
		createdAt: order.createdAt,
		updatedAt: order.createdAt,
		orderStatus,
		paymentMethod: "shopify",
		paymentStatus: order.financialStatus?.toLowerCase() || "pending",
		currencyCode: order.currentTotalPrice?.currencyCode || "INR",
		subTotal: Number(order.currentSubtotalPrice?.amount || 0),
		shippingCharge: Number(order.currentTotalShippingPrice?.amount || 0),
		totalAmount: Number(order.currentTotalPrice?.amount || 0),
		customerUrl: order.customerUrl,
		shippingAddress: order.shippingAddress
			? {
					name: order.shippingAddress.name,
					addressLine1: order.shippingAddress.address1,
					addressLine2: order.shippingAddress.address2,
					city: order.shippingAddress.city,
					state: order.shippingAddress.province,
					pinCode: order.shippingAddress.zip,
					country: order.shippingAddress.country,
					phone: order.shippingAddress.phone,
				}
			: null,
		items: items.map((item) => {
			const quantity = item.currentQuantity ?? item.quantity ?? 1;
			const lineTotal = Number(item.discountedTotalPrice?.amount || 0);
			return {
				title: item.title,
				quantity,
				price: quantity ? lineTotal / quantity : lineTotal,
				image: item.image?.url || "",
			};
		}),
	};
}

export default function OrdersPage() {
	const {
		user,
		isAuthenticated,
		loading: authLoading,
		authType,
		customerAccountSession,
	} = useAuth();
	const { orderId: routeOrderId } = useParams();
	const [searchParams] = useSearchParams();
	const queryOrderId = searchParams.get("id") || "";

	// Active tab: "my_orders" (if authenticated) or "track"
	const [activeTab, setActiveTab] = useState(
		isAuthenticated ? "my_orders" : "track"
	);

	// User orders state
	const [myOrders, setMyOrders] = useState([]);
	const [isLoadingOrders, setIsLoadingOrders] = useState(false);
	const [ordersError, setOrdersError] = useState("");
	const [selectedOrder, setSelectedOrder] = useState(null);

	// Search & Filter state for list
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");

	// Tracking lookup state
	const [trackingForm, setTrackingForm] = useState({
		orderId: routeOrderId || queryOrderId || "",
		phone: user?.phone || user?.shippingAddress?.phone || "",
		email: user?.email || "",
	});
	const [trackedOrder, setTrackedOrder] = useState(null);
	const [isTrackingLoading, setIsTrackingLoading] = useState(false);
	const [trackingError, setTrackingError] = useState("");

	// Cancel order action state
	const [cancellingOrderId, setCancellingOrderId] = useState(null);
	const [cancelConfirmId, setCancelConfirmId] = useState(null);
	const [actionMessage, setActionMessage] = useState({ type: "", text: "" });

	// Switch tab if auth state changes
	useEffect(() => {
		if (isAuthenticated && !routeOrderId && !queryOrderId) {
			setActiveTab("my_orders");
		}
	}, [isAuthenticated, routeOrderId, queryOrderId]);

	// Fetch customer's orders if authenticated
	const fetchMyOrders = useCallback(async () => {
		if (!isAuthenticated || authLoading) return;
		setIsLoadingOrders(true);
		setOrdersError("");
		try {
			const list =
				authType === "customer-account"
					? (await customerAccountService.getOrders(customerAccountSession)).map(
							mapShopifyOrder,
						)
					: (await orderApi.getMyOrders()).data?.data || [];
			setMyOrders(list);

			// If route or query param matches an order in the list, auto-select it
			const targetId = routeOrderId || queryOrderId;
			if (targetId) {
				const match = list.find(
					(o) =>
						String(o._id) === targetId ||
						String(o._id).slice(-8).toUpperCase() === targetId.replace(/^#|^AVY-|^ORD-/i, "").toUpperCase() ||
						String(o.orderId).replace(/^#/, "").toLowerCase() === targetId.replace(/^#/, "").toLowerCase()
				);
				if (match) {
					setSelectedOrder(match);
					setActiveTab("my_orders");
				}
			}
		} catch (err) {
			console.error("Failed to load orders:", err);
			setOrdersError(
				err.response?.data?.message || "Unable to load your orders right now."
			);
		} finally {
			setIsLoadingOrders(false);
		}
	}, [
		authType,
		authLoading,
		customerAccountSession,
		isAuthenticated,
		queryOrderId,
		routeOrderId,
	]);

	useEffect(() => {
		fetchMyOrders();
	}, [fetchMyOrders]);

	// Auto-trigger tracking if orderId is in URL but user is not logged in or order is not in list
	useEffect(() => {
		const targetId = routeOrderId || queryOrderId;
		if (targetId && !selectedOrder) {
			setTrackingForm((prev) => ({ ...prev, orderId: targetId }));
			setActiveTab("track");
		}
	}, [routeOrderId, queryOrderId, selectedOrder]);

	// Handle Tracking Lookup Form Submission
	const handleTrackOrder = async (e) => {
		if (e) e.preventDefault();
		if (!trackingForm.orderId.trim()) {
			setTrackingError("Please enter your Order ID.");
			return;
		}
		if (!trackingForm.phone.trim() && !trackingForm.email.trim()) {
			setTrackingError("Please enter the phone number or email used during checkout.");
			return;
		}

		setIsTrackingLoading(true);
		setTrackingError("");
		setActionMessage({ type: "", text: "" });

		try {
			const res = await orderApi.trackOrder({
				orderId: trackingForm.orderId.trim(),
				phone: trackingForm.phone.trim(),
				email: trackingForm.email.trim(),
			});
			const foundOrder = res.data?.data;
			setTrackedOrder(foundOrder);
		} catch (err) {
			console.error("Track order error:", err);
			setTrackingError(
				err.response?.data?.message ||
					"Order not found or verification details did not match. Please verify your info."
			);
			setTrackedOrder(null);
		} finally {
			setIsTrackingLoading(false);
		}
	};

	// Handle Order Cancellation
	const handleCancelOrder = async (orderIdToCancel) => {
		setCancellingOrderId(orderIdToCancel);
		setActionMessage({ type: "", text: "" });
		try {
			const targetOrder =
				(selectedOrder && selectedOrder._id === orderIdToCancel ? selectedOrder : null) ||
				(trackedOrder && trackedOrder._id === orderIdToCancel ? trackedOrder : null) ||
				myOrders.find((o) => o._id === orderIdToCancel);

			const payload = {
				email: targetOrder?.contactEmail || targetOrder?.shippingAddress?.email,
				phone: targetOrder?.contactPhone || targetOrder?.shippingAddress?.phone,
			};

			await orderApi.cancelOrder(orderIdToCancel, payload);
			setActionMessage({
				type: "success",
				text: "Order cancelled successfully. Stock has been restored.",
			});
			setCancelConfirmId(null);

			// Refresh active state
			if (selectedOrder && selectedOrder._id === orderIdToCancel) {
				setSelectedOrder((prev) => ({ ...prev, orderStatus: "cancelled" }));
			}
			if (trackedOrder && trackedOrder._id === orderIdToCancel) {
				setTrackedOrder((prev) => ({ ...prev, orderStatus: "cancelled" }));
			}
			setMyOrders((prev) =>
				prev.map((o) =>
					o._id === orderIdToCancel ? { ...o, orderStatus: "cancelled" } : o
				)
			);
			fetchMyOrders();
		} catch (err) {
			setActionMessage({
				type: "error",
				text: err.response?.data?.message || "Failed to cancel order.",
			});
		} finally {
			setCancellingOrderId(null);
		}
	};

	// Filter & search orders
	const filteredOrders = useMemo(() => {
		return myOrders.filter((order) => {
			// Status match
			if (statusFilter === "active") {
				if (!["pending", "confirmed", "processing", "shipped"].includes(order.orderStatus)) {
					return false;
				}
			} else if (statusFilter === "delivered") {
				if (order.orderStatus !== "delivered") return false;
			} else if (statusFilter === "cancelled") {
				if (order.orderStatus !== "cancelled") return false;
			}

			// Search match
			if (!searchTerm.trim()) return true;
			const term = searchTerm.toLowerCase();
			const orderId = String(order.orderId || order._id).toLowerCase();
			const customer = (order.customerName || order.shippingAddress?.name || "").toLowerCase();
			const city = (order.shippingAddress?.city || "").toLowerCase();
			const hasItem = (order.items || []).some((item) =>
				(item.title || item.name || "").toLowerCase().includes(term)
			);

			return orderId.includes(term) || customer.includes(term) || city.includes(term) || hasItem;
		});
	}, [myOrders, statusFilter, searchTerm]);

	// Print invoice helper
	const handlePrintInvoice = () => {
		window.print();
	};

	return (
		<div className="min-h-screen bg-stone-50/50 py-8 sm:py-12">
			{/* Top Header & Breadcrumbs */}
			<div className="mx-auto max-w-6xl px-4 sm:px-6">
				<div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
					<div>
						<div className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark mb-2">
							<Sparkles className="h-3.5 w-3.5" />
							<span>Ayurvedic Dispensary Orders & Tracking</span>
						</div>
						<h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
							Orders & Shipments
						</h1>
						<p className="mt-1 text-xs sm:text-sm text-ink/60">
							Track real-time courier movement, view remedy breakdowns, or manage order cancellations.
						</p>
					</div>

					{/* Navigation tabs */}
					<div className="flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-xs border border-ink/10">
						{isAuthenticated && (
							<button
								type="button"
								onClick={() => {
									setActiveTab("my_orders");
									setTrackedOrder(null);
								}}
								className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
									activeTab === "my_orders"
										? "bg-ink text-white shadow-xs"
										: "text-ink/70 hover:text-ink hover:bg-stone-100"
								}`}
							>
								<Package className="h-4 w-4" />
								<span>My Orders ({myOrders.length})</span>
							</button>
						)}
						<button
							type="button"
							onClick={() => {
								setActiveTab("track");
								setSelectedOrder(null);
							}}
							className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
								activeTab === "track"
									? "bg-brand text-white shadow-xs"
									: "text-ink/70 hover:text-ink hover:bg-stone-100"
							}`}
						>
							<Truck className="h-4 w-4" />
							<span>Track an Order</span>
						</button>
					</div>
				</div>

				{/* Action alert message */}
				{actionMessage.text && (
					<div
						className={`mt-4 flex items-center justify-between rounded-xl p-3.5 text-xs font-medium border ${
							actionMessage.type === "success"
								? "bg-emerald-50 text-emerald-800 border-emerald-200"
								: "bg-rose-50 text-rose-800 border-rose-200"
						}`}
					>
						<div className="flex items-center gap-2">
							{actionMessage.type === "success" ? (
								<CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
							) : (
								<AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
							)}
							<span>{actionMessage.text}</span>
						</div>
						<button
							type="button"
							onClick={() => setActionMessage({ type: "", text: "" })}
							className="text-ink/40 hover:text-ink cursor-pointer"
						>
							<X className="h-4 w-4" />
						</button>
					</div>
				)}

				{/* CONTENT: TAB 1 - MY ORDERS (AUTHENTICATED) */}
				{activeTab === "my_orders" && (
					<div className="mt-8">
						{selectedOrder ? (
							/* Single Order Detailed View */
							<OrderDetailedCard
								order={selectedOrder}
								onBack={() => setSelectedOrder(null)}
								onCancel={handleCancelOrder}
								cancelling={cancellingOrderId === selectedOrder._id}
								cancelConfirmId={cancelConfirmId}
								setCancelConfirmId={setCancelConfirmId}
								onPrint={handlePrintInvoice}
							/>
						) : (
							/* Orders List with Search & Filters */
							<div>
								{/* Search & Filter Toolbar */}
								<div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
									<div className="relative flex-1 max-w-md">
										<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40" />
										<input
											type="text"
											value={searchTerm}
											onChange={(e) => setSearchTerm(e.target.value)}
											placeholder="Search by order ID, remedy name, city..."
											className="w-full rounded-xl border border-ink/15 bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-ink placeholder:text-ink/40 focus:border-brand focus:outline-none shadow-xs"
										/>
										{searchTerm && (
											<button
												type="button"
												onClick={() => setSearchTerm("")}
												className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/30 hover:text-ink"
											>
												<X className="h-3.5 w-3.5" />
											</button>
										)}
									</div>

									{/* Filter Pills */}
									<div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
										{[
											{ id: "all", label: "All Orders" },
											{ id: "active", label: "Active" },
											{ id: "delivered", label: "Delivered" },
											{ id: "cancelled", label: "Cancelled" },
										].map((tab) => (
											<button
												key={tab.id}
												type="button"
												onClick={() => setStatusFilter(tab.id)}
												className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer shrink-0 ${
													statusFilter === tab.id
														? "bg-forest text-white shadow-xs"
														: "bg-white text-ink/70 hover:bg-stone-100 border border-ink/10"
												}`}
											>
												{tab.label}
											</button>
										))}
									</div>
								</div>

								{/* Orders Cards Grid */}
								{isLoadingOrders ? (
									<div className="space-y-4">
										{[1, 2, 3].map((i) => (
											<div
												key={i}
												className="h-36 rounded-2xl bg-white border border-ink/5 p-6 animate-pulse"
											/>
										))}
									</div>
								) : ordersError ? (
									<div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-8 text-center">
										<AlertCircle className="mx-auto h-8 w-8 text-rose-500 mb-2" />
										<p className="text-sm font-semibold text-rose-900">{ordersError}</p>
										<button
											type="button"
											onClick={fetchMyOrders}
											className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
										>
											<RefreshCw className="h-3.5 w-3.5" />
											<span>Retry</span>
										</button>
									</div>
								) : filteredOrders.length === 0 ? (
									<div className="rounded-2xl border border-ink/10 bg-white p-12 text-center shadow-xs">
										<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand mb-4">
											<ShoppingBag className="h-8 w-8" />
										</div>
										<h3 className="text-base font-bold text-ink">
											{searchTerm || statusFilter !== "all"
												? "No matching orders found"
												: "No orders placed yet"}
										</h3>
										<p className="mt-1 text-xs text-ink/60 max-w-sm mx-auto">
											{searchTerm || statusFilter !== "all"
												? "Try adjusting your search criteria or resetting filters."
												: "Experience the healing power of authentic Ayurveda. Browse our natural remedies today."}
										</p>
										<Link
											to="/shop"
											className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-forest/90 transition-all cursor-pointer"
										>
											<span>Explore Natural Remedies</span>
											<ArrowRight className="h-4 w-4" />
										</Link>
									</div>
								) : (
									<div className="space-y-4">
										{filteredOrders.map((order) => (
											<OrderListItemCard
												key={order._id}
												order={order}
												onViewDetails={() => setSelectedOrder(order)}
												onCancel={() => setCancelConfirmId(order._id)}
												cancelConfirmId={cancelConfirmId}
												setCancelConfirmId={setCancelConfirmId}
												onConfirmCancel={handleCancelOrder}
												cancelling={cancellingOrderId === order._id}
											/>
										))}
									</div>
								)}
							</div>
						)}
					</div>
				)}

				{/* CONTENT: TAB 2 - TRACK AN ORDER (GUEST OR DIRECT WHATSAPP VISITOR) */}
				{activeTab === "track" && (
					<div className="mt-8">
						{trackedOrder ? (
							<OrderDetailedCard
								order={trackedOrder}
								onBack={() => setTrackedOrder(null)}
								onCancel={handleCancelOrder}
								cancelling={cancellingOrderId === trackedOrder._id}
								cancelConfirmId={cancelConfirmId}
								setCancelConfirmId={setCancelConfirmId}
								onPrint={handlePrintInvoice}
							/>
						) : (
							<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
								{/* Left: Verification form */}
								<div className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 border border-ink/10 shadow-sm">
									<div className="flex items-center gap-2.5 text-brand mb-3">
										<Truck className="h-5 w-5" />
										<span className="text-xs font-bold uppercase tracking-wider">
											Direct Shipment Verification
										</span>
									</div>
									<h2 className="text-xl sm:text-2xl font-bold text-ink">
										Track Your Avyora Order
									</h2>
									<p className="mt-1 text-xs text-ink/60">
										Received a WhatsApp notification? Enter your Order ID and phone number or email to view live transit progress.
									</p>

									<form onSubmit={handleTrackOrder} className="mt-6 space-y-4">
										{trackingError && (
											<div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
												<AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
												<span>{trackingError}</span>
											</div>
										)}

										<div>
											<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
												Order ID <span className="text-rose-500">*</span>
											</label>
											<div className="relative">
												<input
													type="text"
													required
													value={trackingForm.orderId}
													onChange={(e) =>
														setTrackingForm({ ...trackingForm, orderId: e.target.value })
													}
													placeholder="e.g. #AVY-65B82A1 or 67e2a9b4..."
													className="w-full rounded-xl border border-ink/20 bg-stone-50/50 py-3 pl-4 pr-10 text-xs font-semibold text-ink placeholder:text-ink/40 focus:bg-white focus:border-brand focus:outline-none"
												/>
												<Package className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/30" />
											</div>
											<p className="mt-1 text-[11px] text-ink/50">
												Found in your order confirmation WhatsApp message or email.
											</p>
										</div>

										<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
											<div>
												<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
													Phone Number
												</label>
												<div className="relative">
													<input
														type="tel"
														value={trackingForm.phone}
														onChange={(e) =>
															setTrackingForm({ ...trackingForm, phone: e.target.value })
														}
														placeholder="10-digit mobile number"
														className="w-full rounded-xl border border-ink/20 bg-stone-50/50 py-3 pl-4 pr-10 text-xs font-semibold text-ink placeholder:text-ink/40 focus:bg-white focus:border-brand focus:outline-none"
													/>
													<Phone className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/30" />
												</div>
											</div>

											<div>
												<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
													Email Address
												</label>
												<div className="relative">
													<input
														type="email"
														value={trackingForm.email}
														onChange={(e) =>
															setTrackingForm({ ...trackingForm, email: e.target.value })
														}
														placeholder="Checkout email"
														className="w-full rounded-xl border border-ink/20 bg-stone-50/50 py-3 pl-4 pr-10 text-xs font-semibold text-ink placeholder:text-ink/40 focus:bg-white focus:border-brand focus:outline-none"
													/>
												</div>
											</div>
										</div>

										<p className="text-[11px] text-ink/50">
											For security verification, provide either the phone number or email used during order checkout.
										</p>

										<button
											type="submit"
											disabled={isTrackingLoading}
											className="w-full flex items-center justify-center gap-2 rounded-xl bg-forest py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-md hover:bg-forest/90 transition-all cursor-pointer disabled:opacity-50"
										>
											{isTrackingLoading ? (
												<>
													<RefreshCw className="h-4 w-4 animate-spin" />
													<span>Verifying Shipment...</span>
												</>
											) : (
												<>
													<Truck className="h-4 w-4" />
													<span>Track Shipment Live</span>
												</>
											)}
										</button>
									</form>

									{!isAuthenticated && (
										<div className="mt-6 border-t border-ink/10 pt-4 text-center text-xs text-ink/60">
											<span>Have an Avyora member account? </span>
											<Link to="/login" className="font-bold text-brand hover:underline">
												Sign In
											</Link>
											<span> to view your complete purchase history.</span>
										</div>
									)}
								</div>

								{/* Right: Helpful Delivery Information */}
								<div className="lg:col-span-5 space-y-4">
									<div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs">
										<h3 className="text-sm font-bold text-ink mb-3 flex items-center gap-2">
											<ShieldCheck className="h-4 w-4 text-brand" />
											<span>Avyora Delivery Promise</span>
										</h3>
										<ul className="space-y-3 text-xs text-ink/70">
											<li className="flex items-start gap-2.5">
												<CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
												<span>Freshly prepared formulations dispatched in tamper-evident sealed packaging.</span>
											</li>
											<li className="flex items-start gap-2.5">
												<CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
												<span>SMS & WhatsApp tracking alerts dispatched at every milestone.</span>
											</li>
											<li className="flex items-start gap-2.5">
												<CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
												<span>Average air courier delivery timeline: 2 to 4 business days across India.</span>
											</li>
										</ul>
									</div>

									<div className="rounded-3xl border border-brand/20 bg-gradient-to-br from-brand/10 to-amber-50/50 p-6 shadow-xs">
										<h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark mb-1">
											Instant Support Assistance
										</h4>
										<p className="text-xs text-ink/70 mb-4">
											Need to update your delivery address or contact our Ayurvedic practitioner? Reach out on WhatsApp directly.
										</p>
										<a
											href="https://wa.me/919105428549?text=Hello%20Avyora%20Team%2C%20I%20need%20help%20with%20my%20order"
											target="_blank"
											rel="noopener noreferrer"
											className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors"
										>
											<MessageCircle className="h-4 w-4" />
											<span>Chat on WhatsApp</span>
										</a>
									</div>
								</div>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}

// ---------------------------------------------------------------------------
// SUB-COMPONENT: ORDER LIST ITEM CARD
// ---------------------------------------------------------------------------
function OrderListItemCard({
	order,
	onViewDetails,
	onCancel,
	cancelConfirmId,
	setCancelConfirmId,
	onConfirmCancel,
	cancelling,
}) {
	const status = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.pending;
	const isCancelEligible = ["pending", "confirmed", "processing"].includes(order.orderStatus);
	const items = order.items || [];
	const displayId = getDisplayOrderId(order);

	return (
		<div className="group rounded-2xl border border-ink/10 bg-white p-5 sm:p-6 shadow-xs hover:shadow-md transition-all">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/5 pb-4">
				<div className="flex flex-wrap items-center gap-2 sm:gap-3">
					<span className="font-mono text-sm font-bold text-ink">{displayId}</span>
					<span
						className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.badgeClass}`}
					>
						<span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
						<span>{status.label}</span>
					</span>
				</div>

				<div className="flex items-center gap-2 text-xs text-ink/50">
					<Calendar className="h-3.5 w-3.5" />
					<span>{formatDate(order.createdAt)}</span>
				</div>
			</div>

			{/* Middle preview: items and total */}
			<div className="my-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
				<div className="flex items-center gap-3 overflow-x-auto pb-1 md:pb-0">
					{items.slice(0, 3).map((item, idx) => {
						const imgSrc = item.image || item.product?.imageUrl || "/icon.png";
						return (
							<div
								key={idx}
								className="flex items-center gap-2.5 rounded-xl bg-stone-50 p-2 border border-ink/5 shrink-0"
							>
								<img
									src={imgSrc}
									alt={item.title || "Remedy"}
									className="h-10 w-10 rounded-lg object-cover bg-white"
									onError={(e) => {
										e.target.src = "/icon.png";
									}}
								/>
								<div className="max-w-[130px]">
									<p className="text-xs font-semibold text-ink truncate">
										{item.title || item.name || "Remedy"}
									</p>
									<p className="text-[11px] text-ink/50">Qty: {item.quantity || 1}</p>
								</div>
							</div>
						);
					})}
					{items.length > 3 && (
						<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-xs font-bold text-ink/60 shrink-0">
							+{items.length - 3}
						</div>
					)}
				</div>

				<div className="flex items-baseline md:items-end flex-col gap-0.5">
					<span className="text-[11px] uppercase tracking-wider text-ink/50 font-bold">
						Total Amount
					</span>
					<span className="text-lg font-bold text-ink">
						{formatOrderMoney(order.totalAmount, order)}
					</span>
					<span className="text-[10px] text-ink/50 uppercase font-medium">
						{order.isShopify
							? "Shopify checkout"
							: order.paymentMethod === "razorpay"
								? "Prepaid (Razorpay)"
								: "Cash on Delivery"}
					</span>
				</div>
			</div>

			{/* Bottom Action Footer */}
			<div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/5 pt-3">
				<p className="text-xs text-ink/60 truncate max-w-sm">
					<span className="font-medium text-ink">Shipping to: </span>
					{order.shippingAddress?.city || "India"}
					{order.shippingAddress?.state ? `, ${order.shippingAddress.state}` : ""}
				</p>

				<div className="flex items-center gap-2">
					{!order.isShopify && isCancelEligible ? (
						cancelConfirmId === order._id ? (
							<div className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1">
								<span className="text-[11px] font-bold text-rose-800">Cancel this order?</span>
								<button
									type="button"
									disabled={cancelling}
									onClick={() => onConfirmCancel(order._id)}
									className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-700 cursor-pointer disabled:opacity-50"
								>
									{cancelling ? "Cancelling..." : "Yes, Cancel"}
								</button>
								<button
									type="button"
									onClick={() => setCancelConfirmId(null)}
									className="rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-ink border border-ink/20 hover:bg-stone-50 cursor-pointer"
								>
									Keep
								</button>
							</div>
						) : (
							<button
								type="button"
								onClick={onCancel}
								className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
							>
								Cancel Order
							</button>
						)
					) : !order.isShopify &&
						(order.orderStatus === "shipped" || order.orderStatus === "delivered") ? (
						<button
							type="button"
							disabled
							title="Order has already been shipped with courier and cannot be cancelled"
							className="rounded-xl border border-ink/15 bg-ink/5 px-3 py-1.5 text-xs font-semibold text-ink/40 cursor-not-allowed opacity-60 flex items-center gap-1.5"
						>
							<Truck className="h-3.5 w-3.5" />
							<span>Shipped (Cannot Cancel)</span>
						</button>
					) : null}
					<button
						type="button"
						onClick={onViewDetails}
						className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand transition-colors cursor-pointer"
					>
						<span>View Details & Tracking</span>
						<ChevronRight className="h-3.5 w-3.5" />
					</button>
				</div>
			</div>
		</div>
	);
}

// ---------------------------------------------------------------------------
// SUB-COMPONENT: ORDER DETAILED CARD (FULL TIMELINE, ITEMS & SUMMARY)
// ---------------------------------------------------------------------------
function OrderDetailedCard({
	order,
	onBack,
	onCancel,
	cancelling,
	cancelConfirmId,
	setCancelConfirmId,
	onPrint,
}) {
	const status = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.pending;
	const isCancelled = order.orderStatus === "cancelled";
	const isCancelEligible = ["pending", "confirmed", "processing"].includes(order.orderStatus);
	const displayId = getDisplayOrderId(order);
	const items = order.items || [];
	const shipping = order.shippingAddress || {};

	// Progress tracker calculation (1: Placed, 2: Confirmed, 3: Shipped, 4: Delivered)
	const currentStep = status.step;

	const steps = [
		{ step: 1, title: "Order Placed", date: order.createdAt },
		{ step: 2, title: "Confirmed", date: order.paidAt || order.updatedAt },
		{ step: 3, title: "Shipped", date: order.shippedAt },
		{ step: 4, title: "Delivered", date: order.deliveredAt },
	];

	return (
		<div className="space-y-6">
			{/* Top Bar with Back Button */}
			<div className="flex flex-wrap items-center justify-between gap-4">
				<button
					type="button"
					onClick={onBack}
					className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-xs border border-ink/10 hover:bg-stone-100 transition-colors cursor-pointer"
				>
					<ArrowRight className="h-3.5 w-3.5 rotate-180" />
					<span>Back to Orders List</span>
				</button>

				<div className="flex items-center gap-2">
					{order.customerUrl && (
						<a
							href={order.customerUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1.5 rounded-xl border border-ink/15 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-stone-50 transition-colors"
						>
							<span>Shopify order status</span>
							<ExternalLink className="h-3.5 w-3.5" />
						</a>
					)}
					<button
						type="button"
						onClick={onPrint}
						className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-ink shadow-xs border border-ink/10 hover:bg-stone-50 cursor-pointer"
					>
						<Printer className="h-3.5 w-3.5" />
						<span>Print Receipt</span>
					</button>

					<a
						href={`https://wa.me/919999999999?text=${encodeURIComponent(
							`Hello Avyora Team, I have a question regarding my order ${displayId}`
						)}`}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 cursor-pointer"
					>
						<MessageCircle className="h-3.5 w-3.5" />
						<span>Support on WhatsApp</span>
					</a>
				</div>
			</div>

			{/* Main Card */}
			<div className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 shadow-sm">
				{/* Order Header Summary */}
				<div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-6">
					<div>
						<div className="flex items-center gap-2.5 mb-1.5">
							<span className="font-mono text-xl sm:text-2xl font-bold text-ink">
								{displayId}
							</span>
							<span
								className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-bold ${status.badgeClass}`}
							>
								<span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
								<span>{status.label}</span>
							</span>
						</div>
						<p className="text-xs text-ink/50 flex items-center gap-2">
							<Calendar className="h-3.5 w-3.5" />
							<span>Placed on {formatDate(order.createdAt)}</span>
						</p>
					</div>

					<div className="text-right">
						<span className="text-xs uppercase tracking-wider text-ink/50 font-bold block">
							Total Paid
						</span>
						<span className="text-2xl font-bold text-ink">
							{formatOrderMoney(order.totalAmount, order)}
						</span>
					</div>
				</div>

				{/* INTERACTIVE TRACKING STEPPER */}
				<div className="my-8 rounded-2xl bg-stone-50 p-6 border border-ink/5">
					<h3 className="text-xs font-bold uppercase tracking-wider text-ink/70 mb-6 flex items-center gap-2">
						<Truck className="h-4 w-4 text-brand" />
						<span>Delivery Progress & Status</span>
					</h3>

					{isCancelled ? (
						<div className="flex items-center gap-3 rounded-xl bg-rose-50 border border-rose-200 p-4 text-rose-900">
							<AlertCircle className="h-6 w-6 shrink-0 text-rose-600" />
							<div>
								<h4 className="text-sm font-bold">This Order was Cancelled</h4>
								<p className="text-xs text-rose-700 mt-0.5">
									Any paid amount will be reversed according to our refund timeline. Contact support if you did not request this cancellation.
								</p>
							</div>
						</div>
					) : (
						<div className="relative">
							{/* Stepper Line */}
							<div className="hidden sm:block absolute top-4 left-6 right-6 h-0.5 bg-stone-200" />
							<div
								className="hidden sm:block absolute top-4 left-6 h-0.5 bg-emerald-500 transition-all duration-500"
								style={{
									width:
										currentStep === 1
											? "0%"
											: currentStep === 2
											? "33%"
											: currentStep === 3
											? "66%"
											: "95%",
								}}
							/>

							{/* Stepper items */}
							<div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
								{steps.map((st) => {
									const isPassed = currentStep >= st.step;
									const isCurrent = currentStep === st.step;

									return (
										<div
											key={st.step}
											className="relative flex sm:flex-col items-center sm:items-center gap-3 sm:gap-2 text-left sm:text-center"
										>
											<div
												className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all shadow-xs z-10 ${
													isPassed
														? "bg-emerald-600 text-white ring-4 ring-emerald-100"
														: "bg-white text-ink/40 border-2 border-stone-300"
												}`}
											>
												{isPassed ? <CheckCircle2 className="h-4 w-4" /> : st.step}
											</div>
											<div>
												<p
													className={`text-xs font-bold ${
														isCurrent
															? "text-emerald-700"
															: isPassed
															? "text-ink"
															: "text-ink/40"
													}`}
												>
													{st.title}
												</p>
												{st.date && (
													<p className="text-[10px] text-ink/40">
														{new Date(st.date).toLocaleDateString("en-IN", {
															day: "numeric",
															month: "short",
														})}
													</p>
												)}
											</div>
										</div>
									);
								})}
							</div>

							<div className="mt-6 rounded-xl bg-white p-3.5 border border-ink/5 flex items-center gap-2.5 text-xs text-ink/70">
								<Clock className="h-4 w-4 text-brand shrink-0" />
								<span>{status.description}</span>
							</div>
						</div>
					)}
				</div>

				{/* Two Column Layout: Items on Left, Shipping & Summary on Right */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
					{/* Left: Items list */}
					<div className="lg:col-span-7 space-y-4">
						<h3 className="text-xs font-bold uppercase tracking-wider text-ink mb-3 flex items-center gap-2">
							<Package className="h-4 w-4 text-brand" />
							<span>Remedies Ordered ({items.length})</span>
						</h3>

						<div className="divide-y divide-ink/5 border border-ink/10 rounded-2xl overflow-hidden bg-white">
							{items.map((item, idx) => {
								const imgSrc =
									item.image || item.product?.imageUrl || "/icon.png";
								const lineTotal = (item.price || 0) * (item.quantity || 1);

								return (
									<div key={idx} className="flex items-center gap-4 p-4 hover:bg-stone-50/50">
										<img
											src={imgSrc}
											alt={item.title || "Remedy"}
											className="h-14 w-14 rounded-xl object-cover border border-ink/5 bg-white shrink-0"
											onError={(e) => {
												e.target.src = "/icon.png";
											}}
										/>
										<div className="flex-1 min-w-0">
											<h4 className="text-xs font-bold text-ink truncate">
												{item.title || item.name || "Ayurvedic Remedy"}
											</h4>
											<p className="text-[11px] text-ink/50 mt-0.5">
												Qty: {item.quantity || 1} × {formatOrderMoney(item.price, order)}
											</p>
										</div>
										<div className="text-right shrink-0">
											<span className="text-xs font-bold text-ink">
												{formatOrderMoney(lineTotal, order)}
											</span>
										</div>
									</div>
								);
							})}
						</div>
					</div>

					{/* Right: Shipping Address & Financial Breakdown */}
					<div className="lg:col-span-5 space-y-6">
						{/* Delivery Address */}
						<div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs">
							<h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3 flex items-center gap-2">
								<MapPin className="h-4 w-4 text-brand" />
								<span>Shipping Address</span>
							</h4>

							<p className="text-xs font-bold text-ink">
								{order.customerName || shipping.name || "Customer"}
							</p>
							<p className="mt-1 text-xs text-ink/70 leading-relaxed">
								{[
									shipping.addressLine1,
									shipping.addressLine2,
									shipping.city,
									shipping.state,
									shipping.pinCode,
									shipping.country || "India",
								]
									.filter(Boolean)
									.join(", ")}
							</p>

							{(order.contactPhone || shipping.phone) && (
								<p className="mt-2 text-xs text-ink/60 flex items-center gap-1.5">
									<Phone className="h-3 w-3 text-ink/40" />
									<span>{order.contactPhone || shipping.phone}</span>
								</p>
							)}
						</div>

						{/* Payment & Charges Breakdown */}
						<div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs space-y-2.5">
							<h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-3 flex items-center gap-2">
								<CreditCard className="h-4 w-4 text-brand" />
								<span>Payment Summary</span>
							</h4>

							<div className="flex justify-between text-xs text-ink/70">
								<span>Subtotal</span>
								<span className="font-medium text-ink">
									{formatOrderMoney(order.subTotal || order.totalAmount, order)}
								</span>
							</div>

							<div className="flex justify-between text-xs text-ink/70">
								<span>Shipping Charges</span>
								<span className="font-medium text-emerald-700">
									{order.shippingCharge
										? formatOrderMoney(order.shippingCharge, order)
										: "Free"}
								</span>
							</div>

							<div className="border-t border-ink/5 pt-2.5 flex justify-between text-sm font-bold text-ink">
								<span>Total Amount</span>
								<span>{formatOrderMoney(order.totalAmount, order)}</span>
							</div>

							<div className="mt-3 rounded-xl bg-stone-50 p-2.5 text-[11px] text-ink/60 flex items-center justify-between">
								<span>Payment Method</span>
								<span className="font-bold text-ink uppercase">
									{order.isShopify
										? "Shopify checkout"
										: order.paymentMethod === "razorpay"
											? "Prepaid (Razorpay)"
											: "Cash on Delivery"}
								</span>
							</div>
						</div>

						{/* Order Cancellation eligibility */}
						{!order.isShopify && isCancelEligible ? (
							<div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
								<h5 className="text-xs font-bold text-rose-900 mb-1">Need to cancel this order?</h5>
								<p className="text-[11px] text-rose-700/80 mb-3">
									You can cancel this order while it is still awaiting courier dispatch.
								</p>
								{cancelConfirmId === order._id ? (
									<div className="space-y-2">
										<p className="text-xs font-bold text-rose-900">
											Confirm cancellation of this order?
										</p>
										<div className="flex gap-2">
											<button
												type="button"
												disabled={cancelling}
												onClick={() => onCancel(order._id)}
												className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer disabled:opacity-50"
											>
												{cancelling ? "Cancelling..." : "Yes, Cancel Order"}
											</button>
											<button
												type="button"
												onClick={() => setCancelConfirmId(null)}
												className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-ink border border-ink/15 hover:bg-stone-50 cursor-pointer"
											>
												Keep Order
											</button>
										</div>
									</div>
								) : (
									<button
										type="button"
										onClick={() => setCancelConfirmId(order._id)}
										className="rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
									>
										Cancel Order
									</button>
								)}
							</div>
						) : !order.isShopify &&
							(order.orderStatus === "shipped" || order.orderStatus === "delivered") ? (
							<div className="rounded-2xl border border-ink/10 bg-stone-50 p-4">
								<div className="flex items-center gap-2 text-ink/70 mb-1">
									<Truck className="h-4 w-4 text-ink/50" />
									<h5 className="text-xs font-bold text-ink">Dispatched With Courier</h5>
								</div>
								<p className="text-[11px] text-ink/60 mb-3">
									This order has already been shipped and can no longer be cancelled online.
								</p>
								<button
									type="button"
									disabled
									className="rounded-xl border border-ink/20 bg-white px-3 py-1.5 text-xs font-semibold text-ink/40 cursor-not-allowed opacity-60 flex items-center gap-1.5"
								>
									<span>Cancel Order (Disabled)</span>
								</button>
							</div>
						) : order.orderStatus === "cancelled" ? (
							<div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-1.5">
								<h5 className="text-xs font-bold text-amber-900">Order Cancelled</h5>
								{order.isShopify ? (
									<p className="text-xs text-ink/60">
										This order was cancelled in Shopify. Check the Shopify order status page for payment or refund details.
									</p>
								) : order.refundStatus === "processed" ? (
									<p className="text-xs text-emerald-800 font-semibold">
										Refund of ₹{Number(order.refundAmount || order.totalAmount || 0).toLocaleString("en-IN")} was processed via Razorpay{order.refundId ? ` (${order.refundId})` : ""}.
									</p>
								) : order.refundStatus === "manual" ? (
									<p className="text-xs text-emerald-800 font-semibold">
										Refund of ₹{Number(order.refundAmount || order.totalAmount || 0).toLocaleString("en-IN")} was settled manually.
									</p>
								) : order.refundStatus === "pending" ? (
									<p className="text-xs text-amber-800 font-medium">
										Refund of ₹{Number(order.refundAmount || order.totalAmount || 0).toLocaleString("en-IN")} is pending administrative approval.
									</p>
								) : (
									<p className="text-xs text-ink/60">
										Order cancelled. No payment was deducted (Cash on Delivery).
									</p>
								)}
							</div>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
}
