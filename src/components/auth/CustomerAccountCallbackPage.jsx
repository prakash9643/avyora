import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function CustomerAccountCallbackPage() {
	const { completeCustomerLogin } = useAuth();
	const location = useLocation();
	const navigate = useNavigate();
	const started = useRef(false);
	const [error, setError] = useState("");

	useEffect(() => {
		if (started.current) return;
		started.current = true;
		completeCustomerLogin(location.search)
			.then((returnTo) => navigate(returnTo || "/", { replace: true }))
			.catch((authError) => {
				setError(
					authError.message ||
						"Unable to complete Shopify sign-in. Please try again.",
				);
			});
	}, [completeCustomerLogin, location.search, navigate]);

	return (
		<div className="flex min-h-[70vh] items-center justify-center bg-white px-4 py-16">
			<div className="max-w-md text-center">
				{error ? (
					<>
						<p className="text-sm text-red-700" role="alert">
							{error}
						</p>
						<Link
							to="/login"
							className="mt-5 inline-block text-xs font-semibold text-ink underline"
						>
							Return to sign in
						</Link>
					</>
				) : (
					<p className="text-sm text-ink/60" role="status">
						Completing secure Shopify sign-in...
					</p>
				)}
			</div>
		</div>
	);
}
