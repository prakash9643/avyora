import { useState } from "react";
import { newsletterApi } from "../../api";

const VALUES = [
	{
		number: "01",
		title: "Quality First",
		description:
			"We carefully select quality ingredients and botanical extracts while maintaining high standards throughout our formulation process. Every Avyora product is developed with consistency, care, and attention to what goes into it.",
	},
	{
		number: "02",
		title: "Customer-Centered",
		description:
			"Your wellness journey is personal. That’s why we focus on clear information, thoughtful support, and products designed around real everyday wellness needs—helping you make more informed choices with confidence.",
	},
	{
		number: "03",
		title: "Integrity & Transparency",
		description:
			"Trust matters to us. From ingredient selection to product information, we believe in being clear about what we create and why. Our approach is rooted in responsible formulation, honest communication, and transparency.",
	},
	{
		number: "04",
		title: "Holistic Wellness",
		description:
			"We see wellness as more than a single product or routine. Avyora encourages a balanced approach that brings together mindful living, botanical wellness, healthy habits, and everyday self-care.",
	},
];

// Images 1–8 from /public folder only
const SLIDER_IMAGES = [
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEGDlGUCmJfebS69mTHrG4aBzM7Ckjuc81R3F5", alt: "Herbal product 1" },
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEbXKvcmnyvHhkXJjz1diPVsUY7EW8mI5oNMyO", alt: "Herbal product 2" },
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE5XmQuTZvn18aUTLtAlFRdMs6BWbYuPfZhgr5", alt: "Herbal product 3" },
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k", alt: "Herbal product 4" },
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE0QgWNLCbq6JjFaVrX3oynW5YEu1m2cxTgh79", alt: "Herbal product 5" },
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEKFSO5d4ADbc3tSsYgpEz6fodOeKFnyXuk8TI", alt: "Herbal product 6" },
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEg0dNtlqQlfAzHVtskiaLb7cnwWR3BeGS6JmT", alt: "Herbal product 7" },
	{ src: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEQmFCx6nXMuLUnmq8vD9extcKB5IHoAXiTEWr", alt: "Herbal product 8" },
];

export default function AboutPage() {
	const [email, setEmail] = useState("");
	const [subscribed, setSubscribed] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	async function handleSubscribe(e) {
		e.preventDefault();
		if (!email.trim()) return;
		setError("");
		try {
			setLoading(true);
			await newsletterApi.subscribe(email.trim(), "about_page");
			setSubscribed(true);
		} catch (err) {
			setError(
				err.response?.data?.message ||
					"Unable to subscribe right now. Please try again."
			);
		} finally {
			setLoading(false);
		}
	}

	// Duplicate the array so the marquee loops seamlessly
	const marqueeItems = [...SLIDER_IMAGES, ...SLIDER_IMAGES];

	return (
		<div className="min-h-screen bg-white">
			{/* Page Header */}
			<section className="mx-auto max-w-7xl px-6 pt-16 pb-12 sm:px-10 sm:pt-20 sm:pb-16 text-center">
				<h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl md:text-6xl">
					About Avyora
				</h1>
				<p className="mt-3 text-sm sm:text-base font-medium text-ink/80 tracking-wide max-w-2xl mx-auto">
					Wellness inspired by nature, created with care.
				</p>
				<div className="mt-5 text-xs sm:text-sm text-ink/65 leading-relaxed max-w-2xl mx-auto space-y-3">
					<p>
						At Avyora, we believe everyday wellness begins with thoughtful choices. We bring together carefully selected botanical ingredients, quality-focused formulations, and a holistic approach to create wellness products designed to complement modern lifestyles.
					</p>
					<p>
						Our purpose is simple: to make plant-inspired wellness easier to understand, trust, and incorporate into your daily routine.
					</p>
				</div>
			</section>

			{/* Section 1: Hero Image + Core Values Grid */}
			<section className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12 pb-20 sm:pb-28">
				<div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16 items-center">
					{/* Left: Product hero image from public folder */}
					<div className="aspect-square w-full overflow-hidden bg-[#f4f4f4]">
						<img
							src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEcfKtckCqmM6B4W01GY9yAw3CRXnfZSlxgu72"
							alt="Avyora botanical craftsmanship"
							className="h-full w-full object-cover"
						/>
					</div>

					{/* Right: 2x2 Values Matrix */}
					<div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 sm:gap-y-12">
						{VALUES.map((item) => (
							<div key={item.number} className="space-y-2">
								<span className="text-xs font-semibold tracking-wider text-ink/40">
									{item.number}
								</span>
								<h3 className="text-base sm:text-lg font-bold text-ink">
									{item.title}
								</h3>
								<p className="text-xs sm:text-sm leading-relaxed text-ink/65">
									{item.description}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Section 2: Infinite Auto-Scrolling Image Marquee */}
			<section className="pb-24 sm:pb-32 overflow-hidden">
				{/* CSS keyframe injected via a style tag */}
				<style>{`
					@keyframes marquee-scroll {
						0%   { transform: translateX(0); }
						100% { transform: translateX(-50%); }
					}
					.marquee-track {
						display: flex;
						width: max-content;
						animation: marquee-scroll 30s linear infinite;
					}
					.marquee-track:hover {
						animation-play-state: paused;
					}
				`}</style>

				<div className="marquee-track">
					{marqueeItems.map((img, i) => (
						<div
							key={i}
							className="flex-shrink-0 w-[160px] sm:w-[200px] md:w-[240px] aspect-[3/4] overflow-hidden mr-3"
						>
							<img
								src={img.src}
								alt={img.alt}
								className="h-full w-full object-cover"
							/>
						</div>
					))}
				</div>
			</section>

			{/* Section 3: Newsletter Promo Banner */}
			<section className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12 pb-24">
				<div className="grid grid-cols-1 md:grid-cols-2 items-center bg-[#fafafa] border border-ink/10 overflow-hidden">
					{/* Left Content */}
					<div className="p-8 sm:p-12 lg:p-16 space-y-4">
						<h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-ink">
							Stay connected to better wellness
						</h2>
						<p className="text-xs sm:text-sm text-ink/60 leading-relaxed max-w-md">
							Be the first to discover Avyora updates, wellness insights, botanical education, new products, and special offers—delivered straight to your inbox.
						</p>

						{subscribed ? (
							<p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
								✓ Thank you for subscribing to our wellness updates!
							</p>
						) : (
							<form
								onSubmit={handleSubscribe}
								className="mt-6 flex flex-col sm:flex-row gap-3 pt-2 max-w-md"
							>
								<input
									type="email"
									required
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									placeholder="Enter your email"
									disabled={loading}
									className="flex-1 bg-white border border-ink/15 px-4 py-2.5 text-xs text-ink placeholder:text-ink/40 focus:border-ink/50 focus:outline-none disabled:opacity-60"
								/>
								<button
									type="submit"
									disabled={loading}
									className="bg-white border border-ink/20 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-white cursor-pointer whitespace-nowrap disabled:opacity-60"
								>
									{loading ? "SUBSCRIBING..." : "SUBSCRIBE"}
								</button>
							</form>
						)}

						{error && (
							<p className="text-xs text-red-600 font-medium pt-1">
								{error}
							</p>
						)}
					</div>

					{/* Right Image — from public folder */}
					<div className="aspect-[4/3] md:aspect-auto md:h-full w-full overflow-hidden">
						<img
							src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEUfkEdbAGEdSnVxeJQN5aHwtkW20c7oqvmgu9"
							alt="Avyora botanical collection"
							className="h-full w-full object-cover"
						/>
					</div>
				</div>
			</section>
		</div>
	);
}
