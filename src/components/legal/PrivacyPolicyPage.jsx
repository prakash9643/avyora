import { Link } from "react-router-dom";
import { ShieldCheck, Mail, Globe, ArrowRight, Lock, Phone, MapPin } from "lucide-react";

export default function PrivacyPolicyPage() {
	return (
		<div className="min-h-screen bg-white">
			{/* Page Header */}
			<section className="border-b border-ink/10 bg-surface/30 px-6 py-14 sm:px-10 sm:py-20 lg:px-12">
				<div className="mx-auto max-w-4xl text-center">
					<div className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink/70 shadow-xs mb-5">
						<ShieldCheck className="h-3.5 w-3.5 text-brand" />
						Legal & Transparency
					</div>
					<h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl md:text-5xl">
						Privacy Policy
					</h1>
					<p className="mt-3 text-xs sm:text-sm font-semibold uppercase tracking-widest text-ink/50">
						Last Updated: September 2026
					</p>
					<div className="mt-6 text-sm sm:text-base leading-relaxed text-ink/75 max-w-2xl mx-auto space-y-3">
						<p>
							At Avyora, we respect your privacy and are committed to protecting the personal information you share with us. This Privacy Policy explains how we may collect, use, store, and protect your information when you visit <span className="font-semibold text-ink">avyoranatural.com</span>, purchase our products, subscribe to communications, or otherwise interact with our website.
						</p>
						<p className="text-xs sm:text-sm text-ink/60 italic">
							By using our website, you acknowledge the practices described in this Privacy Policy.
						</p>
					</div>
				</div>
			</section>

			{/* Main Content */}
			<div className="mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-12">
				<div className="divide-y divide-ink/10">

					{/* Section 1 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">01</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Information We Collect
							</h2>
						</div>
						<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								We may collect information that you provide directly to us when you place an order, create an account, contact us, subscribe to our newsletter, or interact with features available on our website.
							</p>
							<p className="font-medium text-ink">This information may include:</p>
							<ul className="space-y-2 list-none text-ink/70">
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Name</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Email address</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Phone number</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Billing and shipping address</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Order and purchase information</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Account information</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Information submitted through forms or customer support requests</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Payment-related information required to complete a transaction</span>
								</li>
							</ul>
							<div className="mt-3 flex items-start gap-2.5 rounded-lg bg-surface/50 p-3.5 text-xs text-ink/70 border border-ink/5">
								<Lock className="h-4 w-4 text-brand shrink-0 mt-0.5" />
								<span>
									Payment information may be processed securely by third-party payment service providers. Avyora may not directly store complete credit or debit card details.
								</span>
							</div>
						</div>
					</div>

					{/* Section 2 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">02</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Information Collected Automatically
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								When you access our website, certain information may be collected automatically through cookies and similar technologies.
							</p>
							<p>
								This may include your IP address, browser type, device information, pages visited, referring website, time spent on pages, and general interaction with our website.
							</p>
							<p>
								We may use this information to understand how visitors use our website and to improve its functionality, content, security, and overall user experience.
							</p>
						</div>
					</div>

					{/* Section 3 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">03</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								How We Use Your Information
							</h2>
						</div>
						<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p className="font-medium text-ink">We may use the information we collect to:</p>
							<ul className="space-y-2 list-none text-ink/70">
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Process and fulfill your orders</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Arrange shipping and delivery</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Provide order confirmations and updates</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Respond to questions and customer service requests</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Manage customer accounts</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Improve our products, website, and services</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Prevent fraudulent or unauthorized transactions</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Maintain website security</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Comply with applicable legal requirements</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Send promotional communications when you have chosen to receive them</span>
								</li>
							</ul>
							<p className="text-xs text-ink/65 italic pt-1">
								You may unsubscribe from promotional emails using the unsubscribe option included in those communications.
							</p>
						</div>
					</div>

					{/* Section 4 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">04</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Cookies and Similar Technologies
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Avyora may use cookies and similar technologies to help the website function correctly, remember certain preferences, understand website traffic, and improve your browsing experience.
							</p>
							<p>
								Some cookies may also be used for analytics, advertising, or marketing purposes where permitted.
							</p>
							<p>
								You can control or disable certain cookies through your browser settings. Disabling cookies may affect the functionality of some parts of our website.
							</p>
						</div>
					</div>

					{/* Section 5 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">05</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								How We Share Information
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p className="font-semibold text-ink">
								We do not sell your personal information simply for commercial gain.
							</p>
							<p>
								We may share information with trusted service providers when reasonably necessary to operate our business. These may include payment processors, shipping and logistics providers, website hosting services, analytics providers, email service providers, customer-support platforms, and other technology partners.
							</p>
							<p>
								These third parties may access information only as necessary to perform the services they provide, subject to their respective privacy practices and applicable agreements.
							</p>
							<p>
								We may also disclose information when required by law, legal process, government request, or when reasonably necessary to protect Avyora, our customers, or others.
							</p>
						</div>
					</div>

					{/* Section 6 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">06</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Payment Information
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Payments made through our website may be handled by third-party payment processors.
							</p>
							<p>
								The collection and processing of payment information by those providers are subject to their respective privacy policies, terms, and security practices.
							</p>
							<p>
								We encourage you to review the policies of the payment provider presented during checkout.
							</p>
						</div>
					</div>

					{/* Section 7 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">07</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Data Security
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								We take reasonable administrative, technical, and organizational measures designed to protect personal information against unauthorized access, misuse, alteration, loss, or disclosure.
							</p>
							<p>
								However, no method of transmitting or storing information electronically can be guaranteed to be completely secure.
							</p>
						</div>
					</div>

					{/* Section 8 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">08</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Data Retention
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								We may retain personal information for as long as reasonably necessary to fulfill the purposes described in this Privacy Policy, maintain business and transaction records, resolve disputes, prevent fraud, enforce agreements, and meet applicable legal, tax, accounting, or regulatory obligations.
							</p>
						</div>
					</div>

					{/* Section 9 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">09</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Your Privacy Choices
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Depending on where you live and applicable privacy laws, you may have certain rights regarding your personal information.
							</p>
							<p>
								These may include rights to request access to, correction of, or deletion of certain personal information, as well as rights to restrict or object to certain processing activities.
							</p>
							<p>
								You may contact Avyora to submit an applicable privacy request. We may need to verify your identity before processing certain requests.
							</p>
						</div>
					</div>

					{/* Section 10 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">10</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Marketing Communications
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								If you subscribe to Avyora's newsletter or agree to receive promotional communications, we may send you information about products, wellness content, promotions, special offers, or company updates.
							</p>
							<p>
								You can opt out of marketing emails at any time by selecting the unsubscribe link provided in the email.
							</p>
							<p>
								Transactional communications relating to your purchases or account may still be sent when necessary.
							</p>
						</div>
					</div>

					{/* Section 11 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">11</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Third-Party Links
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Our website may contain links to websites or services operated by third parties.
							</p>
							<p>
								Avyora is not responsible for the privacy practices, security, or content of third-party websites. We recommend reviewing the privacy policy of any external website before providing personal information.
							</p>
						</div>
					</div>

					{/* Section 12 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">12</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Children's Privacy
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Avyora's website and products are not intended to knowingly collect personal information from children in violation of applicable law.
							</p>
							<p>
								If we become aware that personal information has been collected from a child contrary to applicable legal requirements, we may take appropriate steps to delete it.
							</p>
						</div>
					</div>

					{/* Section 13 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">13</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Business Transfers
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								If Avyora undergoes a merger, acquisition, restructuring, sale of assets, or similar business transaction, certain information may be transferred as part of that transaction, subject to applicable legal requirements and appropriate safeguards.
							</p>
						</div>
					</div>

					{/* Section 14 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">14</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Changes to This Privacy Policy
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								We may update this Privacy Policy periodically to reflect changes in our business practices, website functionality, services, or applicable requirements.
							</p>
							<p>
								When changes are made, the updated version will be posted on this page with a revised Last Updated date.
							</p>
							<p>
								We encourage you to review this page periodically.
							</p>
						</div>
					</div>

					{/* Section 15 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">15</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Contact Us
							</h2>
						</div>
						<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								If you have questions, concerns, or requests regarding this Privacy Policy or the way Avyora handles personal information, please contact us through the contact information provided on our website.
							</p>
							
							<div className="mt-4 rounded-xl border border-ink/10 bg-surface/40 p-5 space-y-3">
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
