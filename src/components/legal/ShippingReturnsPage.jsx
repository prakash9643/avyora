import { Link } from "react-router-dom";
import { Truck, RotateCcw, Globe, Mail, ArrowRight, Clock, AlertTriangle, CheckCircle2, Phone, MapPin } from "lucide-react";

export default function ShippingReturnsPage() {
	return (
		<div className="min-h-screen bg-white">
			{/* Page Header */}
			<section className="border-b border-ink/10 bg-surface/30 px-6 py-14 sm:px-10 sm:py-20 lg:px-12">
				<div className="mx-auto max-w-4xl text-center">
					<div className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink/70 shadow-xs mb-5">
						<Truck className="h-3.5 w-3.5 text-brand" />
						Fulfillment & Returns
					</div>
					<h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl md:text-5xl">
						Shipping & Returns Policy
					</h1>
					<p className="mt-3 text-xs sm:text-sm font-semibold uppercase tracking-widest text-ink/50">
						Last Updated: September 2026
					</p>
					<div className="mt-6 text-sm sm:text-base leading-relaxed text-ink/75 max-w-2xl mx-auto space-y-3">
						<p>
							At Avyora, we want your shopping experience to be simple and dependable from the moment you place your order until it reaches your doorstep. This Shipping & Returns Policy explains how orders are processed, shipped, delivered, returned, and refunded.
						</p>
					</div>
				</div>
			</section>

			{/* Main Content */}
			<div className="mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-12">

				{/* ----------------- SHIPPING POLICY ----------------- */}
				<div className="mb-14">
					<div className="inline-flex items-center gap-2 border-b-2 border-brand pb-2 mb-6">
						<Truck className="h-5 w-5 text-brand" />
						<h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink uppercase">
							Shipping Policy
						</h2>
					</div>

					<div className="divide-y divide-ink/10">

						{/* Section 1 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">01</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Order Processing
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									Once your order has been successfully placed and payment has been confirmed, our team will begin preparing it for shipment.
								</p>
								<p className="font-medium text-ink">
									Orders are generally processed within <span className="font-semibold text-brand">1–3 business days</span>, excluding weekends and public holidays.
								</p>
								<p>
									During holidays, promotional periods, product launches, or periods of high order volume, processing may take slightly longer.
								</p>
							</div>
						</div>

						{/* Section 2 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">02</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Shipping & Delivery
								</h3>
							</div>
							<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p className="font-semibold text-ink">We currently ship to India.</p>
								<p className="text-ink font-medium">Estimated delivery times are:</p>
								<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
									<div className="rounded-xl border border-ink/10 bg-surface/50 p-4">
										<p className="text-xs uppercase tracking-wider text-ink/60 font-semibold mb-1">Standard</p>
										<p className="font-bold text-ink text-sm sm:text-base">3–5 Business Days</p>
									</div>
									<div className="rounded-xl border border-ink/10 bg-surface/50 p-4">
										<p className="text-xs uppercase tracking-wider text-ink/60 font-semibold mb-1">Express</p>
										<p className="font-bold text-ink text-sm sm:text-base">5–7 Business Days</p>
										<p className="text-[11px] text-ink/50 mt-0.5">if available</p>
									</div>
									<div className="rounded-xl border border-ink/10 bg-surface/50 p-4">
										<p className="text-xs uppercase tracking-wider text-ink/60 font-semibold mb-1">International</p>
										<p className="font-bold text-ink text-sm sm:text-base">7–10 Business Days</p>
										<p className="text-[11px] text-ink/50 mt-0.5">if applicable</p>
									</div>
								</div>
								<p className="text-xs text-ink/60 italic pt-1">
									Delivery times are estimates and begin after your order has been processed. Actual delivery may vary depending on your location, courier operations, weather, customs, or circumstances beyond our reasonable control.
								</p>
							</div>
						</div>

						{/* Section 3 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">03</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Shipping Charges
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									Applicable shipping charges will be displayed during checkout before you complete your purchase.
								</p>
								<p>
									We may occasionally offer free shipping or promotional shipping rates. Any minimum order value, location restrictions, or other conditions will be clearly stated with the applicable offer.
								</p>
							</div>
						</div>

						{/* Section 4 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">04</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Order Tracking
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									Once your order has been shipped, you may receive a shipping confirmation containing tracking information where tracking is available.
								</p>
								<p>
									Please allow some time for the courier's tracking system to update after receiving your shipment confirmation.
								</p>
							</div>
						</div>

						{/* Section 5 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">05</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Incorrect Shipping Information
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									Customers are responsible for providing a complete and accurate shipping address when placing an order.
								</p>
								<p>
									If you notice an error in your shipping details, please contact us as soon as possible. Once an order has been dispatched, we may not be able to change its delivery address.
								</p>
								<p>
									Additional shipping charges may apply if an order needs to be resent because incorrect or incomplete delivery information was provided.
								</p>
							</div>
						</div>

						{/* Section 6 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">06</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Delayed or Lost Shipments
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									Although we work to ensure orders arrive on time, delays may occasionally occur due to courier issues, severe weather, customs processing, holidays, or other circumstances outside our control.
								</p>
								<p>
									If your tracking information has not updated for an extended period or you believe your package may be lost, please contact our customer support team so we can assist you.
								</p>
							</div>
						</div>

						{/* Section 7 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">07</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Damaged or Incorrect Orders
								</h3>
							</div>
							<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p className="font-semibold text-ink">
									Please inspect your order after delivery.
								</p>
								<p>
									If your product arrives damaged, defective, leaking, or you receive an incorrect item, contact Avyora at{" "}
									<a href="mailto:support@avyoranatural.com" className="text-brand font-semibold underline">
										support@avyoranatural.com
									</a>{" "}
									within <span className="font-bold text-ink">7 days</span> of delivery.
								</p>
								<p className="font-medium text-ink">Please provide:</p>
								<ul className="space-y-2 list-none text-ink/70">
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Your order number</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Name and contact information</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Description of the issue</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Clear photographs of the product and packaging</span>
									</li>
								</ul>
								<p className="pt-1">
									Once reviewed, we may arrange an appropriate replacement, refund, or other resolution in accordance with this policy and applicable law.
								</p>
							</div>
						</div>

					</div>
				</div>

				{/* ----------------- RETURNS POLICY ----------------- */}
				<div className="mb-14">
					<div className="inline-flex items-center gap-2 border-b-2 border-brand pb-2 mb-6">
						<RotateCcw className="h-5 w-5 text-brand" />
						<h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink uppercase">
							Returns Policy
						</h2>
					</div>

					<div className="divide-y divide-ink/10">

						{/* Section 8 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">08</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Return Eligibility
								</h3>
							</div>
							<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									We want you to be satisfied with your Avyora purchase.
								</p>
								<p className="font-semibold text-ink">
									Eligible products may be returned within 7 days of delivery, provided that the product is:
								</p>
								<ul className="space-y-2 list-none text-ink/70">
									<li className="flex items-center gap-2">
										<CheckCircle2 className="h-4 w-4 text-brand shrink-0" />
										<span>Unused and unopened</span>
									</li>
									<li className="flex items-center gap-2">
										<CheckCircle2 className="h-4 w-4 text-brand shrink-0" />
										<span>In its original condition</span>
									</li>
									<li className="flex items-center gap-2">
										<CheckCircle2 className="h-4 w-4 text-brand shrink-0" />
										<span>In its original packaging</span>
									</li>
									<li className="flex items-center gap-2">
										<CheckCircle2 className="h-4 w-4 text-brand shrink-0" />
										<span>Accompanied by proof of purchase</span>
									</li>
									<li className="flex items-center gap-2">
										<CheckCircle2 className="h-4 w-4 text-brand shrink-0" />
										<span>Eligible for return under applicable health and safety requirements</span>
									</li>
								</ul>
								<p className="text-xs text-ink/65 italic pt-1">
									Please contact us before sending a product back so our team can provide the appropriate return instructions.
								</p>
							</div>
						</div>

						{/* Section 9 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">09</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Non-Returnable Products
								</h3>
							</div>
							<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<div className="rounded-lg bg-surface/60 p-4 border border-ink/5">
									<div className="flex items-start gap-2.5 text-xs text-ink/80">
										<AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
										<span>
											For health, hygiene, and product-safety reasons, we may be unable to accept returns of certain products once they have been opened, used, or had their safety seal removed.
										</span>
									</div>
								</div>
								<p className="font-medium text-ink">
									Unless required otherwise by applicable law, products may also be ineligible for return if they are:
								</p>
								<ul className="space-y-2 list-none text-ink/70">
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Opened or partially consumed</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Missing their original packaging or seal</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Damaged after delivery through improper handling</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Purchased as final-sale or clearance items</span>
									</li>
									<li className="flex items-center gap-2">
										<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
										<span>Returned after the applicable return period</span>
									</li>
								</ul>
								<p className="text-xs text-ink/65 italic pt-1">
									This does not affect any statutory rights you may have regarding defective or incorrectly supplied products.
								</p>
							</div>
						</div>

						{/* Section 10 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">10</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									How to Request a Return
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									To request a return, contact us at{" "}
									<a href="mailto:support@avyoranatural.com" className="text-brand font-semibold underline">
										support@avyoranatural.com
									</a>{" "}
									and provide your order number and reason for the return.
								</p>
								<p className="font-semibold text-ink">
									Please do not send products back without first contacting our customer support team.
								</p>
								<p>
									If your return is approved, we will provide instructions regarding where and how to send your product.
								</p>
							</div>
						</div>

						{/* Section 11 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">11</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Return Shipping Costs
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									Unless a product was damaged, defective, or incorrectly supplied, customers may be responsible for applicable return shipping costs.
								</p>
								<p>
									Original shipping charges may be non-refundable except where required by applicable law or where the return results from an error by Avyora.
								</p>
								<p>
									We recommend using a trackable shipping method for eligible returns where appropriate.
								</p>
							</div>
						</div>

					</div>
				</div>

				{/* ----------------- REFUNDS & POLICIES ----------------- */}
				<div className="mb-14">
					<div className="inline-flex items-center gap-2 border-b-2 border-brand pb-2 mb-6">
						<Clock className="h-5 w-5 text-brand" />
						<h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink uppercase">
							Refunds & Order Inquiries
						</h2>
					</div>

					<div className="divide-y divide-ink/10">

						{/* Section 12 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">12</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Refund Processing
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									Once an eligible returned product has been received and inspected, we will notify you regarding the status of your refund.
								</p>
								<p>
									Approved refunds will generally be issued to the original payment method.
								</p>
								<p className="font-semibold text-ink">
									Please allow 5–10 Days after approval for the refund to appear in your account. Actual processing times may vary depending on your bank, card issuer, or payment provider.
								</p>
							</div>
						</div>

						{/* Section 13 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">13</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Exchanges
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									If you receive a damaged, defective, or incorrect product, please contact us at{" "}
									<a href="mailto:support@avyoranatural.com" className="text-brand font-semibold underline">
										support@avyoranatural.com
									</a>.
								</p>
								<p>
									Where appropriate and subject to product availability, we may offer a replacement or exchange.
								</p>
							</div>
						</div>

						{/* Section 14 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">14</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									Order Cancellations
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									If you need to cancel an order, contact us as soon as possible after placing it.
								</p>
								<p>
									We will try to accommodate cancellation requests, but we cannot guarantee cancellation once an order has entered processing or has already been shipped.
								</p>
							</div>
						</div>

						{/* Section 15 */}
						<div className="py-8 sm:py-10">
							<div className="flex items-center gap-3 mb-4">
								<span className="text-xs font-bold tracking-wider text-brand">15</span>
								<h3 className="text-lg font-bold tracking-tight text-ink">
									International Orders
								</h3>
							</div>
							<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
								<p>
									For international shipments, customers may be responsible for applicable customs duties, import taxes, or other charges imposed by the destination country unless otherwise stated during checkout.
								</p>
								<p>
									Customs procedures may also cause delivery delays. Avyora cannot control customs processing times.
								</p>
							</div>
						</div>

					</div>
				</div>

				{/* Contact Us Section */}
				<div className="rounded-2xl border border-ink/10 bg-surface/40 p-6 sm:p-8">
					<h3 className="text-base sm:text-lg font-bold text-ink">
						Contact Us
					</h3>
					<p className="mt-2 text-xs sm:text-sm text-ink/70">
						For questions about shipping, returns, refunds, or your order, please contact:
					</p>
					<div className="mt-4 space-y-3">
						<p className="font-bold text-ink text-sm">Avyora</p>
						<p className="text-xs text-ink/75 leading-relaxed flex items-start gap-2">
							<MapPin className="h-3.5 w-3.5 text-brand shrink-0 mt-0.5" />
							<span>Khasra no. 546 KH, Salempur Mehdood-1, Haridwar (Uttarakhand)-249402</span>
						</p>
						<div className="flex flex-col sm:flex-row sm:items-center flex-wrap gap-3 text-xs text-ink/80 pt-1">
							<a
								href="tel:+919105670567"
								className="inline-flex items-center gap-1.5 text-brand hover:underline font-medium"
							>
								<Phone className="h-3.5 w-3.5" />
								+91 9105670567
							</a>
							<span className="hidden sm:inline text-ink/20">•</span>
							<a
								href="mailto:support@avyoranatural.com"
								className="inline-flex items-center gap-1.5 text-brand hover:underline font-medium"
							>
								<Mail className="h-3.5 w-3.5" />
								support@avyoranatural.com
							</a>
							<span className="hidden sm:inline text-ink/20">•</span>
							<a
								href="https://www.avyoranatural.com"
								target="_blank"
								rel="noopener noreferrer"
								className="inline-flex items-center gap-1.5 text-brand hover:underline font-medium"
							>
								<Globe className="h-3.5 w-3.5" />
								www.avyoranatural.com
							</a>
						</div>
					</div>
				</div>

				{/* Bottom back to shop or support button */}
				<div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-ink/10 pt-8">
					<Link
						to="/support"
						className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink/70 hover:text-brand transition-colors"
					>
						<span>Need customer support?</span>
						<ArrowRight className="h-3.5 w-3.5" />
					</Link>
					<Link
						to="/shop"
						className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand transition-colors"
					>
						Explore Avyora Products
					</Link>
				</div>
			</div>
		</div>
	);
}
