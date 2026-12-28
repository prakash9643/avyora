import { useLocation, Link } from "react-router-dom";
import {
	CheckCircle,
	Package,
	Truck,
	MapPin,
	CreditCard,
	Banknote,
	ArrowRight,
	Printer,
	Sparkles,
	ShieldCheck,
	Home,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { formatImageUrl, findStaticProduct } from "../../context/ProductContext";

export default function OrderSuccessPage() {
	const { isAuthenticated } = useAuth();
	const location = useLocation();
	const order = location.state?.order;

	// Retrieve order from state or most recent fallback from storage
	const latestOrder =
		order ||
		(() => {
			try {
				const saved = JSON.parse(
					localStorage.getItem("avyora_orders") || "[]"
				);
				return saved[0] || null;
			} catch {
				return null;
			}
		})();

	if (!latestOrder) {
		return (
			<div className="min-h-[70vh] bg-white py-16 px-4 flex items-center justify-center">
				<div className="text-center max-w-md space-y-4">
					<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
						<Package className="h-8 w-8" />
					</div>
					<h2 className="text-2xl font-bold text-ink">No Active Order Found</h2>
					<p className="text-xs text-ink/60">
						Please explore our Ayurvedic dispensary to place a new order.
					</p>
					<Link
						to="/shop"
						className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand transition-colors"
					>
						<span>Explore Shop</span>
						<ArrowRight className="h-4 w-4" />
					</Link>
				</div>
			</div>
		);
	}

	const isRazorpay =
		latestOrder.paymentMethod === "razorpay" ||
		location.state?.paymentMethod === "razorpay";
	const isPaid =
		latestOrder.paymentStatus === "paid" ||
		latestOrder.isPaid ||
		location.state?.paymentVerified;

	// Resolve order id
	const displayOrderId =
		latestOrder.orderId ||
		(latestOrder._id
			? `AVY-${latestOrder._id.toString().slice(-6).toUpperCase()}`
			: `AVY-${Math.floor(100000 + Math.random() * 900000)}`);

	// Resolve items
	const rawItems = latestOrder.items || [];
	const items = rawItems.map((item) => {
		const title =
			item.title || item.name || item.product?.name || item.product?.title || "Remedy";
		const price = Number(item.price || item.product?.price) || 0;
		const quantity = Number(item.quantity || item.qty) || 1;
		
		const staticMatch =
			findStaticProduct(item) ||
			(item.product ? findStaticProduct(item.product) : null) ||
			(item.frontendId ? findStaticProduct({ id: item.frontendId, title }) : null);

		const rawImg =
			item.image ||
			item.product?.imageUrl ||
			(Array.isArray(item.product?.images)
				? (typeof item.product.images[0] === "string" ? item.product.images[0] : item.product.images[0]?.url)
				: null) ||
			staticMatch?.imageUrl ||
			staticMatch?.images?.[0] ||
			"https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k";

		const image = formatImageUrl(rawImg, "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k");

		return {
			id: item.frontendId || item.product?._id || item._id || title,
			title,
			price,
			quantity,
			image,
		};
	});

	// Resolve address
	const address = latestOrder.shippingAddress || latestOrder.customer || {};
	const customerName =
		address.name ||
		[address.firstName, address.lastName].filter(Boolean).join(" ") ||
		"Valued Customer";
	const street = address.addressLine1 || address.address || "";
	const cityLine = [address.city, address.state, address.pinCode]
		.filter(Boolean)
		.join(", ");
	const country = address.country || "India";
	const phone = address.phone || latestOrder.contactPhone || "";
	const email = latestOrder.contactEmail || address.email || "";

	// Resolve total
	const totalAmount =
		Number(latestOrder.totalAmount) ||
		Number(latestOrder.financials?.finalTotal) ||
		items.reduce((s, i) => s + i.price * i.quantity, 0);

	const subTotal =
		Number(latestOrder.subTotal) ||
		Number(latestOrder.financials?.subtotal) ||
		totalAmount;

	const estimatedDate = new Date();
	estimatedDate.setDate(estimatedDate.getDate() + 4);
	const formattedDate = estimatedDate.toLocaleDateString("en-US", {
		weekday: "short",
		month: "short",
		day: "numeric",
	});

	return (
		<div className="min-h-screen bg-[#fafafa] pb-24 pt-8">
			<div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
				{/* Top Status Banner */}
				<div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-10 shadow-lg text-center">
					<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
						<CheckCircle className="h-10 w-10" />
					</div>

					<span className="mt-4 inline-block text-xs font-bold uppercase tracking-widest text-emerald-700">
						Order Confirmed & Stored
					</span>

					<h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
						Thank You for Choosing Avyora
					</h1>

					<p className="mt-2 text-xs sm:text-sm text-ink/60 max-w-lg mx-auto">
						Your Ayurvedic formulation has been recorded and is being prepared with utmost botanical reverence in our climate-controlled dispensary.
					</p>

					{/* Order Badge */}
					<div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-ink/[0.03] p-3 px-5 text-xs text-ink border border-ink/5">
						<div>
							<span className="text-[10px] text-ink/40 uppercase tracking-wider block font-semibold">
								Order Reference
							</span>
							<strong className="text-sm font-mono text-ink font-bold">
								#{displayOrderId}
							</strong>
						</div>
						<span className="text-ink/20">|</span>
						<div>
							<span className="text-[10px] text-ink/40 uppercase tracking-wider block font-semibold">
								Estimated Arrival
							</span>
							<strong className="text-sm font-semibold text-emerald-800">
								{formattedDate}
							</strong>
						</div>
					</div>
				</div>

				{/* Payment Details Alert */}
				{isRazorpay ? (
					<div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50/70 p-4 sm:p-5 flex items-start gap-3.5">
						<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
							<CreditCard className="h-4 w-4" />
						</div>
						<div className="text-xs text-blue-950 flex-1">
							<div className="flex items-center justify-between">
								<h4 className="font-bold text-sm">Online Payment Authorized via Razorpay</h4>
								<span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
									{isPaid ? "Paid" : "Authorized"}
								</span>
							</div>
							<p className="mt-1 text-blue-800/80">
								Transaction reference:{" "}
								<strong>
									{latestOrder.razorpayPaymentId ||
										location.state?.paymentId ||
										latestOrder.razorpayOrderId ||
										"pay_verified"}
								</strong>
								{email && (
									<span>
										. A digital confirmation receipt will be sent to <strong>{email}</strong>.
									</span>
								)}
							</p>
						</div>
					</div>
				) : (
					<div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 flex items-start gap-3.5">
						<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-600 text-white">
							<Banknote className="h-4 w-4" />
						</div>
						<div className="text-xs text-amber-900 flex-1">
							<div className="flex items-center justify-between">
								<h4 className="font-bold text-sm">Cash on Delivery (COD) Confirmed</h4>
								<span className="rounded bg-amber-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
									Pay at Doorstep
								</span>
							</div>
							<p className="mt-1 text-amber-800/80">
								Please keep <strong>₹{totalAmount.toFixed(2)}</strong> ready in cash or have your UPI app open when our delivery executive arrives.
							</p>
						</div>
					</div>
				)}

				{/* Order Breakdown Grid */}
				<div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-6">
					{/* Items Summary */}
					<div className="md:col-span-8 rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 shadow-xs">
						<h3 className="text-sm font-bold uppercase tracking-wider text-ink border-b border-ink/10 pb-4">
							Botanical Formulations ({items.length})
						</h3>

						<div className="divide-y divide-ink/10">
							{items.map((item) => (
								<div
									key={item.id}
									className="py-4 flex items-center justify-between gap-4"
								>
									<div className="flex items-center gap-3.5 min-w-0">
										<div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-ink/5 border border-ink/10">
											<img
												src={item.image}
												alt={item.title}
												className="h-full w-full object-cover"
												onError={(e) => {
													e.currentTarget.onerror = null;
													e.currentTarget.src = "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k";
												}}
											/>
										</div>
										<div className="min-w-0">
											<h4 className="text-xs font-bold text-ink truncate">
												{item.title}
											</h4>
											<p className="text-[11px] text-ink/50 mt-0.5">
												Qty: {item.quantity} × ₹{item.price.toFixed(2)}
											</p>
										</div>
									</div>
									<span className="text-xs font-bold text-ink shrink-0">
										₹{(item.price * item.quantity).toFixed(2)}
									</span>
								</div>
							))}
						</div>

						{/* Cost totals */}
						<div className="mt-4 border-t border-ink/10 pt-4 space-y-2 text-xs">
							<div className="flex justify-between text-ink/70">
								<span>Subtotal</span>
								<span>₹{subTotal.toFixed(2)}</span>
							</div>
							<div className="flex justify-between text-emerald-700">
								<span>Delivery</span>
								<span>FREE</span>
							</div>
							<div className="flex justify-between text-sm font-bold text-ink pt-2 border-t border-ink/10">
								<span>Grand Total</span>
								<span className="text-base text-ink">
									₹{totalAmount.toFixed(2)}
								</span>
							</div>
						</div>
					</div>

					{/* Delivery & Customer Summary */}
					<div className="md:col-span-4 space-y-6">
						{/* Guest Account Creation Promotion */}
						{!isAuthenticated && email && (
							<div className="rounded-3xl border border-emerald-300 bg-emerald-50/70 p-6 shadow-xs text-xs space-y-3">
								<div className="flex items-center gap-2 font-bold text-emerald-900 uppercase tracking-wider text-[11px] border-b border-emerald-200 pb-3">
									<ShieldCheck className="h-4 w-4 text-emerald-700" />
									<span>Save & Track This Order</span>
								</div>
								<p className="text-emerald-950/80 leading-relaxed text-xs">
									You checked out as a guest with <strong className="font-semibold text-emerald-950">{email}</strong>. Create an account to easily view your order history, trace deliveries, and manage your profile.
								</p>
								<Link
									to={`/register?email=${encodeURIComponent(email)}&name=${encodeURIComponent(customerName !== "Valued Customer" ? customerName : "")}&phone=${encodeURIComponent(phone || "")}&redirect=/orders`}
									className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-900 transition-colors shadow-xs"
								>
									<span>Create Account with This Email</span>
									<ArrowRight className="h-3.5 w-3.5" />
								</Link>
							</div>
						)}

						{/* Delivery Address */}
						<div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs text-xs space-y-3">
							<div className="flex items-center gap-2 font-bold text-ink uppercase tracking-wider text-[11px] border-b border-ink/10 pb-3">
								<MapPin className="h-3.5 w-3.5 text-brand" />
								<span>Shipping Destination</span>
							</div>
							<div>
								<p className="font-bold text-ink">{customerName}</p>
								{street && <p className="text-ink/70 mt-1">{street}</p>}
								{cityLine && <p className="text-ink/70">{cityLine}</p>}
								<p className="text-ink/70">{country}</p>
								{phone && <p className="text-ink/50 mt-2">Ph: {phone}</p>}
							</div>
						</div>

						{/* Guarantee */}
						<div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs text-xs space-y-2">
							<div className="flex items-center gap-2 font-bold text-ink uppercase tracking-wider text-[11px] border-b border-ink/10 pb-3">
								<Sparkles className="h-3.5 w-3.5 text-brand" />
								<span>Ayurvedic Dispatch Guarantee</span>
							</div>
							<p className="text-ink/60 leading-relaxed">
								Every remedy is freshly packed with tamper-proof security seals and verified potency.
							</p>
						</div>
					</div>
				</div>

				{/* Footer CTA */}
				<div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-ink/10">
					<button
						type="button"
						onClick={() => window.print()}
						className="flex items-center gap-2 rounded-xl border border-ink/20 bg-white px-5 py-3 text-xs font-semibold text-ink hover:bg-ink/5 transition-colors cursor-pointer"
					>
						<Printer className="h-4 w-4" />
						<span>Print Receipt</span>
					</button>

					<div className="flex flex-wrap items-center gap-3">
						<Link
							to="/"
							className="flex items-center gap-2 rounded-xl border border-ink/20 bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-ink hover:bg-ink/5 transition-colors cursor-pointer"
						>
							<Home className="h-4 w-4 text-brand" />
							<span>Go to Home</span>
						</Link>

						<Link
							to="/shop"
							className="flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand transition-colors cursor-pointer"
						>
							<span>Explore More Remedies</span>
							<ArrowRight className="h-4 w-4" />
						</Link>
					</div>
				</div>
			</div>
		</div>
	);
}
