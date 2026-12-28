import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ArrowRight } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { authApi } from "../../services/api";

export default function LoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [rememberMe, setRememberMe] = useState(true);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const [recoveryStep, setRecoveryStep] = useState("login");
	const [recoveryCode, setRecoveryCode] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmNewPassword, setConfirmNewPassword] = useState("");
	const [recoveryLoading, setRecoveryLoading] = useState(false);

	const { login, loginLegacy, recoverPassword } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	const redirectPath = location.state?.from || "/";
	const isAdminLogin = redirectPath.startsWith("/admin");

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");

		if (!email.trim() || (isAdminLogin && !password.trim())) {
			setError(
				isAdminLogin
					? "Please enter both your email and password."
					: "Please enter your email address.",
			);
			return;
		}

		if (!email.includes("@") || !email.includes(".")) {
			setError("Please enter a valid email address.");
			return;
		}

		if (isAdminLogin && password.length < 6) {
			setError("Password must be at least 6 characters.");
			return;
		}

		try {
			setLoading(true);
			if (isAdminLogin) {
				await loginLegacy(email, password);
				navigate(redirectPath);
			} else {
				await login(email, redirectPath);
			}
		} catch (err) {
			setError(
				err.message ||
					"Unable to sign in. Please verify your credentials and try again.",
			);
		} finally {
			setLoading(false);
		}
	};

	const handleForgotPassword = async () => {
		setError("");
		setNotice("");
		if (!isAdminLogin) {
			if (!email.trim()) {
				setError("Enter the email address linked to your account.");
				return;
			}
			try {
				setRecoveryLoading(true);
				await recoverPassword(email);
			} catch (err) {
				setError(err.message || "Unable to open Shopify account recovery.");
			} finally {
				setRecoveryLoading(false);
			}
			return;
		}
		setRecoveryStep("request");
	};

	const handleRecoverySubmit = async (e) => {
		e.preventDefault();
		setError("");
		setNotice("");

		if (!email.trim()) {
			setError("Enter the email address linked to your account.");
			return;
		}

		try {
			setRecoveryLoading(true);
			if (recoveryStep === "request") {
				if (isAdminLogin) {
					const response = await authApi.requestPasswordReset({
						email: email.trim(),
					});
					setNotice(response.data?.message);
					setRecoveryStep("reset");
				} else {
					await recoverPassword(email);
					setNotice(
						"If an account exists for this email, Shopify will send a password reset link.",
					);
					setRecoveryStep("login");
				}
				return;
			}

			if (!/^\d{6}$/.test(recoveryCode.trim())) {
				setError("Enter the 6-digit code sent to your WhatsApp.");
				return;
			}
			if (newPassword.length < 6) {
				setError("Password must be at least 6 characters.");
				return;
			}
			if (newPassword !== confirmNewPassword) {
				setError("The passwords do not match.");
				return;
			}

			const response = await authApi.resetPassword({
				email: email.trim(),
				otp: recoveryCode.trim(),
				password: newPassword,
			});
			setNotice(response.data?.message);
			setRecoveryStep("login");
			setRecoveryCode("");
			setNewPassword("");
			setConfirmNewPassword("");
		} catch (err) {
			setError(
				err.response?.data?.message ||
					"Unable to complete password recovery. Please try again or contact support.",
			);
		} finally {
			setRecoveryLoading(false);
		}
	};

	return (
		<div className="min-h-[85vh] bg-white py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
			<div className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-2xl grid grid-cols-1 lg:grid-cols-12">
				{/* Brand Visual Column (Banner on mobile, side column on desktop) */}
				<div className="relative h-72 sm:h-96 lg:h-full lg:col-span-5 overflow-hidden select-none">
					<img
						src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEESYHJ5DcSLfdwgPh1XDtrC8OGByYH3NjFK4Q"
						alt="Wellness products"
						className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
					/>
					<div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent lg:hidden pointer-events-none" />
				</div>

				{/* Right Form Column */}
				<div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-center">
					<div className="max-w-md mx-auto w-full">
						{/* Header */}
						<div className="mb-8">
							<div className="flex items-center justify-between">
								<span className="text-[11px] font-semibold uppercase tracking-widest text-brand">
									Welcome Back
								</span>
							</div>
							<h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-ink">
								{recoveryStep === "login"
									? "Sign in to Avyora"
									: recoveryStep === "request"
										? "Reset your password"
										: "Enter your reset code"}
							</h1>
							<p className="mt-2 text-xs sm:text-sm text-ink/60">
								{recoveryStep === "login"
									? "Access your bespoke herbal formulations and orders."
									: isAdminLogin
										? "We'll send a one-time code to the WhatsApp number saved on your account."
										: "Continue with Shopify's secure customer account sign-in."}
							</p>
						</div>

						{/* Alerts */}
						{error && (
							<div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700">
								{error}
							</div>
						)}

						{notice && (
							<div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800">
								{notice}
							</div>
						)}

						{/* Form */}
						<form
							onSubmit={recoveryStep === "login" ? handleSubmit : handleRecoverySubmit}
							className="space-y-4"
						>
							{/* Email input */}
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
										placeholder="your.email@example.com"
										className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
									/>
								</div>
							</div>

							{recoveryStep === "login" && isAdminLogin && (
								<>
									{/* Password input */}
									<div>
										<div className="mb-1.5 flex items-center justify-between">
											<label className="block text-xs font-semibold uppercase tracking-wider text-ink/80">
												Password
											</label>
											<button
												type="button"
												onClick={handleForgotPassword}
												className="text-xs text-brand transition-colors hover:text-brand-dark"
											>
												Forgot password?
											</button>
										</div>
										<div className="relative">
											<Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
											<input
												type={showPassword ? "text" : "password"}
												required
												value={password}
												onChange={(e) => setPassword(e.target.value)}
												placeholder="Enter your password"
												className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-3 pl-10 pr-11 text-sm text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:bg-white focus:outline-none"
											/>
											<button
												type="button"
												onClick={() => setShowPassword(!showPassword)}
												className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/40 transition-colors hover:text-ink"
												aria-label={showPassword ? "Hide password" : "Show password"}
											>
												{showPassword ? (
													<EyeOff className="h-4 w-4" />
												) : (
													<Eye className="h-4 w-4" />
												)}
											</button>
										</div>
									</div>

									{/* Remember me */}
									<div className="flex items-center justify-between pt-1">
										<label className="flex cursor-pointer items-center gap-2 text-xs text-ink/70">
											<input
												type="checkbox"
												checked={rememberMe}
												onChange={(e) => setRememberMe(e.target.checked)}
												className="h-4 w-4 cursor-pointer rounded border-ink/30 accent-brand text-brand focus:ring-brand"
											/>
											<span>Remember me on this device</span>
										</label>
									</div>
								</>
							)}

							{recoveryStep === "login" && !isAdminLogin && (
								<button
									type="button"
									onClick={handleForgotPassword}
									className="text-xs text-brand transition-colors hover:text-brand-dark"
								>
									Already have an account? Continue or recover access with Shopify
								</button>
							)}

							{recoveryStep === "reset" && (
								<>
									<div>
										<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink/80">
											WhatsApp code
										</label>
										<input
											type="text"
											inputMode="numeric"
											autoComplete="one-time-code"
											pattern="[0-9]{6}"
											maxLength={6}
											required
											value={recoveryCode}
											onChange={(event) =>
												setRecoveryCode(event.target.value.replace(/\D/g, "").slice(0, 6))
											}
											placeholder="6-digit code"
											className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:border-brand focus:bg-white focus:outline-none"
										/>
									</div>
									<div>
										<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink/80">
											New password
										</label>
										<input
											type="password"
											autoComplete="new-password"
											minLength={6}
											required
											value={newPassword}
											onChange={(event) => setNewPassword(event.target.value)}
											placeholder="At least 6 characters"
											className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:border-brand focus:bg-white focus:outline-none"
										/>
									</div>
									<div>
										<label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink/80">
											Confirm new password
										</label>
										<input
											type="password"
											autoComplete="new-password"
											minLength={6}
											required
											value={confirmNewPassword}
											onChange={(event) => setConfirmNewPassword(event.target.value)}
											placeholder="Re-enter your new password"
											className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] px-4 py-3 text-sm text-ink placeholder:text-ink/40 focus:border-brand focus:bg-white focus:outline-none"
										/>
									</div>
								</>
							)}

							{/* Submit Button */}
							<button
								type="submit"
								disabled={loading || recoveryLoading}
								className="mt-2 w-full flex items-center justify-center gap-2 rounded-xl bg-ink py-3.5 px-4 text-xs font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-brand hover:shadow-lg disabled:opacity-60 cursor-pointer"
							>
								{loading || recoveryLoading ? (
									<span>Please wait...</span>
								) : recoveryStep !== "login" ? (
									<span>
										{recoveryStep === "request" ? "Send WhatsApp code" : "Reset password"}
									</span>
								) : (
									<>
										<span>
											{isAdminLogin
												? "Sign In to Account"
												: "Continue Securely"}
										</span>
										<ArrowRight className="h-4 w-4" />
									</>
								)}
							</button>
						</form>

						{recoveryStep !== "login" && (
							<button
								type="button"
								onClick={() => {
									setRecoveryStep("login");
									setError("");
									setNotice("");
									setRecoveryCode("");
									setNewPassword("");
									setConfirmNewPassword("");
								}}
								className="mt-5 w-full text-center text-xs font-semibold text-brand hover:text-brand-dark"
							>
								Back to sign in
							</button>
						)}

						{recoveryStep === "reset" && (
							<p className="mt-3 text-center text-xs text-ink/60">
								If you don’t receive a code, or your account has no WhatsApp number,{" "}
								<Link to="/support" className="font-semibold text-brand hover:underline">
									please contact support
								</Link>
								.
							</p>
						)}

						{/* Register Switch */}
						<div className="mt-8 text-center text-xs text-ink/70">
							Don't have an Avyora account?{" "}
							<Link
								to="/register"
								className="font-semibold text-brand hover:text-brand-dark transition-colors underline"
							>
								Create an account & get 15% off
							</Link>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
