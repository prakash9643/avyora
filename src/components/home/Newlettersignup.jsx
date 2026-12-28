import { useState } from "react";
import { newsletterApi } from "../../api";

export default function NewsletterSignup() {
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
			await newsletterApi.subscribe(email.trim(), "home_banner");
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
		<section className="bg-ink/5 px-4 py-10 sm:px-8 lg:px-12">
			<div className="mx-auto max-w-7xl overflow-hidden bg-white shadow-sm">
				<div className="grid grid-cols-1 md:grid-cols-2">
					{/* Text + form */}
					<div className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14">
						<h2 className="text-2xl font-semibold text-ink sm:text-3xl">
							A Little More Wellness in Your Inbox
						</h2>

						<p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/65">
							Discover botanical insights, wellness tips, product updates, and special Avyora offers delivered directly to you.
						</p>

						{submitted ? (
							<p className="mt-6 text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
								✓ Thanks for subscribing! You're now on our botanical mailing list.
							</p>
						) : (
							<form
								onSubmit={handleSubmit}
								className="mt-6 flex max-w-md flex-col gap-3 sm:flex-row sm:gap-0"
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
									className="w-full border border-ink/15 bg-ink/[0.03] px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:border-brand focus:outline-none sm:border-r-0 disabled:opacity-60"
								/>
								<button
									type="submit"
									disabled={loading}
									className="shrink-0 border border-ink px-6 py-3 text-xs font-semibold uppercase tracking-widest text-ink transition-colors hover:bg-brand hover:border-brand hover:text-white disabled:opacity-60 cursor-pointer"
								>
									{loading ? "Subscribing..." : "Subscribe"}
								</button>
							</form>
						)}

						{error && (
							<p className="mt-3 text-xs text-red-600 font-medium">
								{error}
							</p>
						)}
					</div>

					{/* Image */}
					<div className="h-56 w-full md:h-auto">
						<img
							src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEUfkEdbAGEdSnVxeJQN5aHwtkW20c7oqvmgu9"
							alt="Sunlit entryway with potted plants"
							className="h-full w-full object-cover"
						/>
					</div>
				</div>
			</div>
		</section>
	);
}
