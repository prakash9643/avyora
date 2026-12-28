import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { newsletterApi } from "../../api";

export default function RegisterPage() {
	const [searchParams] = useSearchParams();
	const initialEmail = searchParams.get("email") || "";
	const redirectUrl =
		searchParams.get("redirect") || (initialEmail ? "/orders" : "/shop");
	const [email, setEmail] = useState(initialEmail);
	const [agreeTerms, setAgreeTerms] = useState(true);
	const [newsletter, setNewsletter] = useState(true);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const { register } = useAuth();

	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		if (!email.trim() || !email.includes("@") || !email.includes(".")) {
			setError("Please provide a valid email address.");
			return;
		}
		if (!agreeTerms) {
			setError("Please accept the Terms of Service to create an account.");
			return;
		}

		try {
			setLoading(true);
			if (newsletter) {
				try {
					await newsletterApi.subscribe(email.trim(), "registration");
				} catch (newsletterError) {
					console.error("Could not subscribe the registration email:", newsletterError);
				}
			}
			await register({ email, returnTo: redirectUrl });
		} catch (registrationError) {
			setError(
				registrationError.message ||
					"Unable to continue to Shopify account creation. Please try again.",
			);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-[85vh] bg-white py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
			<div className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl grid grid-cols-1 lg:grid-cols-12">
				<div className="relative h-[420px] sm:h-[480px] md:h-[540px] lg:h-full lg:col-span-5 overflow-hidden select-none">
					<img
						src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEoWhh1k2mI7Z0vX5EcNaGxpe3fFTnwh1VgBqu"
						alt="Wellness products"
						className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
					/>
					<div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent lg:hidden pointer-events-none" />
				</div>

				<div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-center">
					<div className="max-w-md mx-auto w-full">
						<div className="mb-6">
							<span className="text-[11px] font-semibold uppercase tracking-widest text-brand">
								Create Account
							</span>
							<h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
								Begin Your Wellness Journey
							</h1>
							<p className="mt-1.5 text-xs sm:text-sm text-ink/60">
								Shopify securely creates and protects your customer account.
							</p>
						</div>

						{initialEmail && (
							<div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 flex items-start gap-2.5">
								<ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
								<div>
									<p className="font-semibold text-emerald-950">Continue with your order email</p>
									<p className="text-[11px] text-emerald-800 mt-0.5">
										Your Shopify account can show orders placed with{" "}
										<strong>{initialEmail}</strong>.
									</p>
								</div>
							</div>
						)}

						{error && (
							<div
								className="mb-6 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700"
								role="alert"
							>
								{error}
							</div>
						)}

						<form onSubmit={handleSubmit} className="space-y-4">
							<div>
								<label className="block text-xs font-semibold uppercase tracking-wider text-ink/80 mb-1.5">
									Email Address
								</label>
								<div className="relative">
									<Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
									<input
										type="email"
										required
										value={email}
										onChange={(event) => setEmail(event.target.value)}
										placeholder="your.email@example.com"
										className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
									/>
								</div>
								<p className="mt-2 text-[11px] text-ink/50">
									Shopify will guide you through sign-in or new account creation.
								</p>
							</div>

							<div className="space-y-2.5 pt-1">
								<label className="flex items-start gap-2.5 text-xs text-ink/70 cursor-pointer">
									<input
										type="checkbox"
										checked={agreeTerms}
										onChange={(event) => setAgreeTerms(event.target.checked)}
										className="mt-0.5 h-4 w-4 rounded border-ink/30 text-brand focus:ring-brand accent-brand cursor-pointer"
									/>
									<span>
										I agree to the{" "}
										<Link to="/terms" className="text-brand underline hover:text-brand-dark">
											Terms of Service
										</Link>{" "}
										and{" "}
										<Link
											to="/privacy-policy"
											className="text-brand underline hover:text-brand-dark"
										>
											Privacy Policy
										</Link>
										.
									</span>
								</label>

								<label className="flex items-start gap-2.5 text-xs text-ink/70 cursor-pointer">
									<input
										type="checkbox"
										checked={newsletter}
										onChange={(event) => setNewsletter(event.target.checked)}
										className="mt-0.5 h-4 w-4 rounded border-ink/30 text-brand focus:ring-brand accent-brand cursor-pointer"
									/>
									<span>Email me exclusive botanical releases & the 15% welcome voucher.</span>
								</label>
							</div>

							<button
								type="submit"
								disabled={loading}
								className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl bg-ink py-3.5 px-4 text-xs font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-brand hover:shadow-lg disabled:opacity-60 cursor-pointer"
							>
								{loading ? (
									<span>Connecting to Shopify...</span>
								) : (
									<>
										<span>Continue to Secure Account</span>
										<ArrowRight className="h-4 w-4" />
									</>
								)}
							</button>
						</form>

						<div className="mt-8 text-center text-xs text-ink/70">
							Already have an Avyora account?{" "}
							<Link
								to="/login"
								className="font-semibold text-brand hover:text-brand-dark transition-colors underline"
							>
								Sign In
							</Link>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
