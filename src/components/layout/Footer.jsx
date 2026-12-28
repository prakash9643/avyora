import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { newsletterApi } from "../../api";

const LINK_COLUMNS = [
	{
		heading: "Main",
		links: [
			{ label: "Home", to: "/" },
			{ label: "About Us", to: "/about" },
			{ label: "Shop", to: "/shop" },
			{ label: "Blog", to: "/blog" },
		],
	},
	{
		heading: "Products",
		links: [
			{ label: "Botanical Blends", to: "/shop" },
			{ label: "Capsules", to: "/shop?category=capsules" },
			{ label: "Juices & Tonics", to: "/shop?category=juices" },
			{ label: "Best Sellers", to: "/shop?category=bestsellers" },
		],
	},
	{
		heading: "Help",
		links: [
			{ label: "Support", to: "/support" },
			{ label: "Shipping & Returns", to: "/shipping-returns" },
			{ label: "Terms & Conditions", to: "/terms" },
			{ label: "Privacy Policy", to: "/privacy-policy" },
		],
	},
];

export default function Footer() {
	const [email, setEmail] = useState("");
	const [submitted, setSubmitted] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	async function handleSubmit(e) {
		e.preventDefault();
		if (!email.trim()) return;
		setError("");
		try {
			setLoading(true);
			await newsletterApi.subscribe(email.trim(), "footer");
			setSubmitted(true);
		} catch (err) {
			setError(
				err.response?.data?.message ||
					"Unable to subscribe right now. Please try again."
			);
		} finally {
			setLoading(false);
		}
	}

	return (
		<footer className="bg-ink px-4 py-14 text-white sm:px-8 sm:py-16 lg:px-12">
			<div className="mx-auto max-w-7xl">
				<div className="grid grid-cols-1 gap-12 md:grid-cols-[1.2fr_2fr]">
					{/* Brand + contact */}
					<div>
						<img
							src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvETBZ9Boq5Xcmd5gw1jYLqKRvaV6kZJHiDsn8U"
							alt="logo white"
							className="w-72 max-w-full"
						/>
						<div className="mt-4 space-y-2 text-xs sm:text-sm text-white/70 leading-relaxed">
							<p>
								Khasra no. 546 KH, Salempur Mehdood-1,<br />
								Haridwar (Uttarakhand)-249402
							</p>
							<p className="pt-1">
								<span className="text-white/40 block text-xs">Customer Care Cell:</span>
								<a
									href="tel:+919105670567"
									className="text-white hover:text-brand transition-colors font-medium"
								>
									+91 9105670567
								</a>
							</p>
							<p>
								<span className="text-white/40 block text-xs">E-mail:</span>
								<a
									href="mailto:support@avyoranatural.com"
									className="text-white hover:text-brand transition-colors"
								>
									support@avyoranatural.com
								</a>
							</p>
							<p>
								<span className="text-white/40 block text-xs">Website:</span>
								<a
									href="https://www.avyoranatural.com"
									target="_blank"
									rel="noopener noreferrer"
									className="text-white hover:text-brand transition-colors"
								>
									www.avyoranatural.com
								</a>
							</p>
						</div>
					</div>

					{/* Link columns */}
					<div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
						{LINK_COLUMNS.map((column) => (
							<div key={column.heading}>
								<p className="text-xs font-semibold uppercase tracking-widest text-white/40">
									{column.heading}
								</p>
								<ul className="mt-4 space-y-3">
									{column.links.map((link) => (
										<li key={link.label}>
											<Link
												to={link.to}
												className="text-sm text-white/80 transition-colors hover:text-brand"
											>
												{link.label}
											</Link>
										</li>
									))}
								</ul>
							</div>
						))}
					</div>
				</div>

				{/* Newsletter */}
				<div className="mt-14">
					<p className="text-sm font-semibold text-white">
						Join our newsletter
					</p>

					{submitted ? (
						<p className="mt-4 text-sm font-medium text-emerald-400">
							✓ Thanks for subscribing! You're now on our botanical mailing list.
						</p>
					) : (
						<form
							onSubmit={handleSubmit}
							className="mt-4 flex max-w-md flex-col gap-3 sm:flex-row sm:gap-0"
						>
							<input
								type="email"
								required
								value={email}
								onChange={(e) =>
									setEmail(e.target.value)
								}
								placeholder="Enter your email"
								disabled={loading}
								className="w-full border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-brand focus:outline-none sm:border-r-0 disabled:opacity-60"
							/>
							<button
								type="submit"
								disabled={loading}
								className="shrink-0 bg-white px-6 py-3 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:bg-brand hover:text-white disabled:opacity-60 cursor-pointer"
							>
								{loading ? "Subscribing..." : "Subscribe"}
							</button>
						</form>
					)}

					{error && (
						<p className="mt-3 text-xs text-red-400 font-medium">
							{error}
						</p>
					)}
				</div>

				{/* Bottom line */}
				<div className="mt-14 border-t border-white/10 pt-6">
					<p className="text-sm font-medium text-white/70">
						&copy; {new Date().getFullYear()} Avyora. All rights reserved.
					</p>
					<p className="text-sm font-medium">
						<a
							href="https://www.launchveda.com"
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1 text-brand underline underline-offset-4 decoration-brand/60 hover:decoration-brand hover:text-brand-dark transition-colors"
						>
							<span>Developed By Launchveda Marketing Co.</span>
							<ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
}
