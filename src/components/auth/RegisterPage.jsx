import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, User, Phone, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { newsletterApi } from "../../api";

export default function RegisterPage() {
	const [searchParams] = useSearchParams();
	const initialEmail = searchParams.get("email") || "";
	const initialName = searchParams.get("name") || "";
	const initialPhone = searchParams.get("phone") || "";
	const redirectUrl = searchParams.get("redirect") || (initialEmail ? "/orders" : "/shop");

	const [name, setName] = useState(initialName);
	const [email, setEmail] = useState(initialEmail);
	const [phone, setPhone] = useState(initialPhone);
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [agreeTerms, setAgreeTerms] = useState(true);
	const [newsletter, setNewsletter] = useState(true);
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	const { register } = useAuth();
	const navigate = useNavigate();

	// Calculate simple password strength
	const getPasswordStrength = () => {
		if (!password) return { label: "", color: "bg-gray-200", percent: 0 };
		if (password.length < 6) return { label: "Too Short", color: "bg-red-400", percent: 33 };
		const hasUpper = /[A-Z]/.test(password);
		const hasNumOrSpecial = /[0-9!@#$%^&*]/.test(password);
		if (password.length >= 8 && hasUpper && hasNumOrSpecial) {
			return { label: "Strong", color: "bg-emerald-500", percent: 100 };
		}
		return { label: "Fair", color: "bg-amber-400", percent: 66 };
	};

	const strength = getPasswordStrength();

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");

		if (!name.trim()) {
			setError("Please enter your full name.");
			return;
		}

		if (!email.trim() || !email.includes("@") || !email.includes(".")) {
			setError("Please provide a valid email address.");
			return;
		}

		if (phone.trim() && phone.replace(/\D/g, "").length < 10) {
			setError("Please enter a valid 10-digit phone number.");
			return;
		}

		if (password.length < 6) {
			setError("Password must be at least 6 characters.");
			return;
		}

		if (password !== confirmPassword) {
			setError("Passwords do not match. Please re-enter.");
			return;
		}

		if (!agreeTerms) {
			setError("Please accept the Terms of Service to create an account.");
			return;
		}

		try {
			setLoading(true);
			await register({
				name,
				email,
				phone,
				password,
				confirmPassword,
				acceptsMarketing: newsletter,
			});
			if (newsletter && email.trim()) {
				newsletterApi.subscribe(email.trim(), "registration").catch(() => {});
			}
			// Navigate to target destination or orders
			navigate(redirectUrl);
		} catch (err) {
			setError(err.message || "Failed to create account. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-[85vh] bg-white py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
			<div className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl grid grid-cols-1 lg:grid-cols-12">
				{/* Brand Visual Column (Banner on mobile, side column on desktop) */}
				<div className="relative h-[420px] sm:h-[480px] md:h-[540px] lg:h-full lg:col-span-5 overflow-hidden select-none">
					<img
						src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEoWhh1k2mI7Z0vX5EcNaGxpe3fFTnwh1VgBqu"
						alt="Wellness products"
						className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
					/>
					<div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent lg:hidden pointer-events-none" />
				</div>

				{/* Right Column: Register Form */}
				<div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-center">
					<div className="max-w-md mx-auto w-full">
						{/* Header */}
						<div className="mb-6">
							<span className="text-[11px] font-semibold uppercase tracking-widest text-brand">
								Create Account
							</span>
							<h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
								Begin Your Wellness Journey
							</h1>
							<p className="mt-1.5 text-xs sm:text-sm text-ink/60">
								Sign up in seconds to access personalized herbal formulas.
							</p>
						</div>

						{/* Guest Checkout Notice */}
						{initialEmail && (
							<div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 flex items-start gap-2.5">
								<ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
								<div>
									<p className="font-semibold text-emerald-950">Link Your Recent Order</p>
									<p className="text-[11px] text-emerald-800 mt-0.5">
										Set a password below to connect all orders placed with <strong>{initialEmail}</strong> directly to your new account.
									</p>
								</div>
							</div>
						)}

						{/* Error */}
						{error && (
							<div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700">
								{error}
							</div>
						)}

						{/* Form */}
						<form onSubmit={handleSubmit} className="space-y-4">
							{/* Name */}
							<div>
								<label className="block text-xs font-semibold uppercase tracking-wider text-ink/80 mb-1.5">
									Full Name
								</label>
								<div className="relative">
									<User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
									<input
										type="text"
										required
										value={name}
										onChange={(e) => setName(e.target.value)}
										placeholder="e.g. Dr. Maya Patel"
										className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
									/>
								</div>
							</div>

							{/* Email */}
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
										onChange={(e) => setEmail(e.target.value)}
										placeholder="maya.patel@example.com"
										className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
									/>
								</div>
							</div>

							{/* Phone (Optional) */}
							<div>
								<div className="flex items-center justify-between mb-1.5">
									<label className="block text-xs font-semibold uppercase tracking-wider text-ink/80">
										Phone Number
									</label>
									<span className="text-[10px] text-ink/40 uppercase tracking-wider">Optional</span>
								</div>
								<div className="relative">
									<Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
									<input
										type="tel"
										value={phone}
										onChange={(e) => setPhone(e.target.value)}
										placeholder="+91 98765 43210"
										className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
									/>
								</div>
							</div>

							{/* Password */}
							<div>
								<label className="block text-xs font-semibold uppercase tracking-wider text-ink/80 mb-1.5">
									Password
								</label>
								<div className="relative">
									<Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
									<input
										type={showPassword ? "text" : "password"}
										required
										value={password}
										onChange={(e) => setPassword(e.target.value)}
										placeholder="Create a strong password (min. 6 chars)"
										className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-11 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
									/>
									<button
										type="button"
										onClick={() => setShowPassword(!showPassword)}
										className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink transition-colors cursor-pointer"
										aria-label={showPassword ? "Hide password" : "Show password"}
									>
										{showPassword ? (
											<EyeOff className="h-4 w-4" />
										) : (
											<Eye className="h-4 w-4" />
										)}
									</button>
								</div>

								{/* Strength meter */}
								{password && (
									<div className="mt-2 flex items-center gap-2">
										<div className="h-1.5 flex-1 rounded-full bg-gray-100 overflow-hidden">
											<div
												className={`h-full ${strength.color} transition-all duration-300`}
												style={{ width: `${strength.percent}%` }}
											/>
										</div>
										<span className="text-[10px] font-semibold uppercase tracking-wider text-ink/50">
											{strength.label}
										</span>
									</div>
								)}
							</div>

							{/* Confirm Password */}
							<div>
								<label className="block text-xs font-semibold uppercase tracking-wider text-ink/80 mb-1.5">
									Confirm Password
								</label>
								<div className="relative">
									<Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
									<input
										type={showPassword ? "text" : "password"}
										required
										value={confirmPassword}
										onChange={(e) => setConfirmPassword(e.target.value)}
										placeholder="Re-enter your password"
										className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
									/>
								</div>
							</div>

							{/* Checkboxes */}
							<div className="space-y-2.5 pt-1">
								<label className="flex items-start gap-2.5 text-xs text-ink/70 cursor-pointer">
									<input
										type="checkbox"
										checked={agreeTerms}
										onChange={(e) => setAgreeTerms(e.target.checked)}
										className="mt-0.5 h-4 w-4 rounded border-ink/30 text-brand focus:ring-brand accent-brand cursor-pointer"
									/>
									<span>
										I agree to the{" "}
										<Link to="/terms" className="text-brand underline hover:text-brand-dark">
											Terms of Service
										</Link>{" "}
										and{" "}
										<Link to="/privacy-policy" className="text-brand underline hover:text-brand-dark">
											Privacy Policy
										</Link>.
									</span>
								</label>

								<label className="flex items-start gap-2.5 text-xs text-ink/70 cursor-pointer">
									<input
										type="checkbox"
										checked={newsletter}
										onChange={(e) => setNewsletter(e.target.checked)}
										className="mt-0.5 h-4 w-4 rounded border-ink/30 text-brand focus:ring-brand accent-brand cursor-pointer"
									/>
									<span>
										Email me exclusive botanical releases & the 15% welcome voucher.
									</span>
								</label>
							</div>

							{/* Submit Button */}
							<button
								type="submit"
								disabled={loading}
								className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl bg-ink py-3.5 px-4 text-xs font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-brand hover:shadow-lg disabled:opacity-60 cursor-pointer"
							>
								{loading ? (
									<span>Creating Account...</span>
								) : (
									<>
										<span>Create Avyora Account</span>
										<ArrowRight className="h-4 w-4" />
									</>
								)}
							</button>
						</form>

						{/* Sign In link */}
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
