import { Link } from "react-router-dom";
import { FileText, Globe, Mail, ArrowRight, ShieldAlert, Phone, MapPin } from "lucide-react";

export default function TermsPage() {
	return (
		<div className="min-h-screen bg-white">
			{/* Page Header */}
			<section className="border-b border-ink/10 bg-surface/30 px-6 py-14 sm:px-10 sm:py-20 lg:px-12">
				<div className="mx-auto max-w-4xl text-center">
					<div className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink/70 shadow-xs mb-5">
						<FileText className="h-3.5 w-3.5 text-brand" />
						Legal Agreement
					</div>
					<h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl md:text-5xl">
						Terms & Conditions
					</h1>
					<p className="mt-3 text-xs sm:text-sm font-semibold uppercase tracking-widest text-ink/50">
						Last Updated: September 2026
					</p>
					<div className="mt-6 text-sm sm:text-base leading-relaxed text-ink/75 max-w-2xl mx-auto space-y-3">
						<p>
							Welcome to Avyora. These Terms & Conditions govern your access to and use of <span className="font-semibold text-ink">AvyoraNatural.com</span>, including the purchase of products and use of any services, information, features, or content available through the website.
						</p>
						<p className="text-xs sm:text-sm text-ink/60 italic">
							By accessing, browsing, or making a purchase through our website, you agree to these Terms & Conditions. If you do not agree with these terms, please discontinue use of the website.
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
								About Avyora
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Avyora offers botanical and wellness products intended to complement everyday wellness routines.
							</p>
							<p>
								Product availability, formulations, packaging, pricing, descriptions, and other website information may be updated from time to time.
							</p>
						</div>
					</div>

					{/* Section 2 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">02</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Eligibility and Website Use
							</h2>
						</div>
						<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								By using this website, you confirm that you are legally capable of entering into a binding agreement under the laws applicable to you.
							</p>
							<p className="font-medium text-ink">You agree to use the website only for lawful purposes and not to:</p>
							<ul className="space-y-2 list-none text-ink/70">
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Misuse or interfere with the website or its security.</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Attempt unauthorized access to our systems or accounts.</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Submit false, misleading, or fraudulent information.</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Use the website for unlawful or unauthorized activities.</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Copy or commercially exploit website content without authorization.</span>
								</li>
							</ul>
							<p className="text-xs text-ink/65 italic pt-1">
								We reserve the right to restrict or terminate access where misuse, fraud, or a violation of these Terms is identified.
							</p>
						</div>
					</div>

					{/* Section 3 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">03</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Product Information
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								We make reasonable efforts to provide accurate descriptions, images, ingredients, specifications, prices, and other product information.
							</p>
							<p>
								However, actual product packaging, appearance, labeling, or other details may occasionally differ from images displayed online. Packaging and product information may also change over time.
							</p>
							<p>
								We encourage customers to carefully read the product label, ingredients, directions for use, warnings, and other information supplied with a product before using it.
							</p>
						</div>
					</div>

					{/* Section 4 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">04</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Wellness & Health Information
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<div className="rounded-lg bg-surface/60 p-4 border border-ink/5 mb-3">
								<div className="flex items-start gap-2.5 text-xs font-medium text-ink">
									<ShieldAlert className="h-4 w-4 text-brand shrink-0 mt-0.5" />
									<span>
										Content available on Avyora's website is provided for general informational and educational purposes and should not be considered a substitute for professional medical advice, diagnosis, or treatment.
									</span>
								</div>
							</div>
							<p>
								Our products are not intended to diagnose, treat, cure, or prevent any disease unless specifically authorized and represented as such under applicable law.
							</p>
							<p>
								If you are pregnant, nursing, taking medication, have an existing medical condition, or have questions regarding whether a product is suitable for you, consult an appropriately qualified healthcare professional before use.
							</p>
							<p className="font-semibold text-ink">
								Never disregard professional medical advice based solely on information found on this website.
							</p>
						</div>
					</div>

					{/* Section 5 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">05</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Orders
							</h2>
						</div>
						<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Placing an order through our website constitutes an offer to purchase the selected products.
							</p>
							<p>
								All orders are subject to availability, payment authorization, verification, and acceptance by Avyora.
							</p>
							<p className="font-medium text-ink">
								We reserve the right to cancel or refuse an order where reasonably necessary, including in cases involving:
							</p>
							<ul className="space-y-2 list-none text-ink/70">
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Product unavailability</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Incorrect pricing or product information</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Payment authorization issues</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Suspected fraudulent activity</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Delivery restrictions</span>
								</li>
								<li className="flex items-center gap-2">
									<span className="h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
									<span>Technical or processing errors</span>
								</li>
							</ul>
							<p className="pt-1">
								If payment has already been collected for an order that we subsequently cancel, any applicable refund will be processed according to our policies and the original payment method.
							</p>
						</div>
					</div>

					{/* Section 6 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">06</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Pricing and Payment
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Product prices displayed on the website are subject to change without prior notice.
							</p>
							<p>
								Applicable taxes, shipping charges, delivery fees, or other charges may be displayed during checkout where relevant.
							</p>
							<p>
								We aim to keep pricing information accurate. However, if a product is listed at an incorrect price due to a technical, typographical, or other error, we may cancel the affected order or contact you before processing it.
							</p>
							<p>
								Payments may be processed through third-party payment service providers. Your use of those services may also be subject to the provider's terms and privacy practices.
							</p>
						</div>
					</div>

					{/* Section 7 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">07</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Shipping and Delivery
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Orders will be delivered to the address provided during checkout, subject to availability and applicable delivery restrictions.
							</p>
							<p>
								Any estimated delivery dates or timelines provided on the website are estimates and may be affected by circumstances outside our reasonable control.
							</p>
							<p>
								Customers are responsible for providing complete and accurate delivery information.
							</p>
							<p>
								Additional shipping terms, charges, or restrictions may be provided during checkout or through Avyora's applicable shipping policy.
							</p>
						</div>
					</div>

					{/* Section 8 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">08</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Returns, Refunds and Cancellations
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Returns, refunds, replacements, and cancellations are subject to Avyora's applicable Return & Refund Policy.
							</p>
							<p>
								Certain wellness products may be subject to return restrictions for hygiene, safety, quality-control, or regulatory reasons, particularly once packaging has been opened or tampered with.
							</p>
							<p>
								Please review the applicable policy before making a purchase.
							</p>
						</div>
					</div>

					{/* Section 9 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">09</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Intellectual Property
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Unless otherwise stated, all content appearing on this website—including the Avyora name and branding, logos, graphics, photographs, product imagery, text, website design, icons, videos, and other materials—is owned by or licensed to Avyora and protected by applicable intellectual-property laws.
							</p>
							<p>
								You may access the website for personal, non-commercial use.
							</p>
							<p className="font-semibold text-ink">
								You may not reproduce, modify, republish, distribute, sell, license, or commercially exploit our content without prior written authorization from Avyora or the applicable rights holder.
							</p>
						</div>
					</div>

					{/* Section 10 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">10</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								User Reviews and Submitted Content
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Where our website allows customers to submit reviews, comments, photographs, feedback, or other content, you are responsible for the material you submit.
							</p>
							<p>
								You must not submit content that is unlawful, fraudulent, defamatory, threatening, misleading, infringing, obscene, or otherwise inappropriate.
							</p>
							<p>
								We may moderate or remove submitted content where reasonably necessary, subject to applicable law.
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
								Our website may contain links to third-party websites, platforms, payment providers, or other external services.
							</p>
							<p>
								These third parties operate independently from Avyora. We are not responsible for their content, availability, security, privacy practices, or terms.
							</p>
							<p>
								Accessing a third-party website is at your own discretion and subject to that provider's terms.
							</p>
						</div>
					</div>

					{/* Section 12 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">12</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Privacy
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Your use of our website is also subject to the Avyora Privacy Policy, which explains how we collect, use, store, and handle personal information.
							</p>
							<p>
								By using our website, you acknowledge that your information may be handled as described in that policy and as permitted by applicable law.
							</p>
							<div className="pt-1">
								<Link
									to="/privacy-policy"
									className="text-xs font-semibold text-brand underline hover:text-brand-dark"
								>
									Read our complete Privacy Policy →
								</Link>
							</div>
						</div>
					</div>

					{/* Section 13 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">13</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Cookies
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Our website may use cookies and similar technologies to provide essential functionality, remember preferences, understand website usage, and support analytics or marketing where permitted.
							</p>
							<p>
								Please refer to our Privacy Policy and any applicable cookie notice for further information.
							</p>
						</div>
					</div>

					{/* Section 14 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">14</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Promotions and Discount Codes
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								From time to time, Avyora may offer promotional discounts, coupons, special offers, or other benefits.
							</p>
							<p>
								Such promotions may be subject to separate eligibility requirements, validity periods, minimum purchase amounts, product exclusions, or other conditions.
							</p>
							<p>
								Unless expressly permitted, promotional codes cannot be combined, exchanged for cash, or applied retrospectively.
							</p>
						</div>
					</div>

					{/* Section 15 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">15</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Accuracy and Availability of the Website
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								We make reasonable efforts to maintain accurate and up-to-date website information.
							</p>
							<p>
								However, we do not guarantee that the website will always operate without interruption or that all information will always be complete, current, or error-free.
							</p>
							<p>
								We may modify, suspend, or discontinue parts of the website where reasonably necessary.
							</p>
						</div>
					</div>

					{/* Section 16 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">16</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Limitation of Liability
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								To the maximum extent permitted by applicable law, Avyora will not be liable for indirect, incidental, special, or consequential losses arising from use of, or inability to use, the website or products, except where liability cannot legally be excluded or limited.
							</p>
							<p>
								Nothing in these Terms is intended to exclude or restrict consumer rights or other rights that cannot lawfully be excluded.
							</p>
						</div>
					</div>

					{/* Section 17 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">17</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Indemnification
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								To the extent permitted by applicable law, you agree to be responsible for losses or claims arising from your unlawful use of the website, infringement of another person's rights, or material violation of these Terms.
							</p>
						</div>
					</div>

					{/* Section 18 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">18</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Communications
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								When you provide your contact details, we may send transactional communications relating to orders, payments, deliveries, account activity, customer support, or other services you request.
							</p>
							<p>
								Where you have provided the required consent, we may also send promotional communications relating to Avyora products, offers, news, and wellness content.
							</p>
							<p className="text-xs text-ink/65 italic pt-1">
								You can unsubscribe from marketing emails through the unsubscribe option provided in those communications.
							</p>
						</div>
					</div>

					{/* Section 19 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">19</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Changes to These Terms
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								Avyora may update these Terms & Conditions from time to time to reflect changes in our website, products, services, business practices, or applicable requirements.
							</p>
							<p>
								The updated Terms will be published on this page with a revised Last Updated date.
							</p>
							<p>
								Your continued use of the website after an update will be governed by the revised Terms to the extent permitted by applicable law.
							</p>
						</div>
					</div>

					{/* Section 20 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">20</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Governing Law and Jurisdiction
							</h2>
						</div>
						<div className="space-y-3 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								These Terms & Conditions will be governed by the laws applicable to the legal entity operating Avyora.
							</p>
							<p>
								Any dispute arising from these Terms or use of the website will be handled by the courts or other dispute-resolution bodies having appropriate jurisdiction under applicable law.
							</p>
						</div>
					</div>

					{/* Section 21 */}
					<div className="py-8 sm:py-10">
						<div className="flex items-center gap-3 mb-4">
							<span className="text-xs font-bold tracking-wider text-brand">21</span>
							<h2 className="text-lg sm:text-xl font-bold tracking-tight text-ink">
								Contact Us
							</h2>
						</div>
						<div className="space-y-4 text-xs sm:text-sm text-ink/75 leading-relaxed pl-6 border-l-2 border-brand/20">
							<p>
								If you have questions regarding these Terms & Conditions, an order, or your use of the Avyora website, please contact us:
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
