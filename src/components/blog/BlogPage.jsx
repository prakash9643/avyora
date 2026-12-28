import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { postApi } from "../../api";

const BASE_CATEGORIES = ["Wellness", "Products", "Brand", "Lifestyle", "Ingredients", "Trends"];

function getCategory(post) {
	return typeof post.postCategory === "object"
		? post.postCategory?.name || "Wellness"
		: post.category || "Wellness";
}

function formatDate(value) {
	if (!value) return "";
	return new Date(value).toLocaleDateString("en-IN", {
		day: "numeric",
		month: "short",
		year: "numeric",
	});
}

export default function BlogPage() {
	const [posts, setPosts] = useState([]);
	const [activeCategory, setActiveCategory] = useState("All");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		let cancelled = false;
		postApi
			.getPublished()
			.then((response) => {
				if (!cancelled) setPosts(response.data?.data || []);
			})
			.catch((requestError) => {
				if (!cancelled) {
					setError(
						requestError.response?.data?.message ||
							"Unable to load blog posts right now."
					);
				}
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});
		return () => {
			cancelled = true;
		};
	}, []);

	const categories = useMemo(
		() => [
			"All",
			...new Set([
				...BASE_CATEGORIES,
				...posts.map(getCategory).filter(Boolean),
			]),
		],
		[posts]
	);
	const filtered =
		activeCategory === "All"
			? posts
			: posts.filter((post) => getCategory(post) === activeCategory);

	return (
		<div className="min-h-screen bg-white">
			<section className="mx-auto max-w-3xl px-6 pt-16 pb-10 text-center sm:px-10 sm:pt-20 sm:pb-12">
				<h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl md:text-6xl">
					Our News
				</h1>
				<p className="mt-3 text-xs tracking-wide text-ink/55 sm:text-sm">
					Stories, updates, and inspirations from our shop to you.
				</p>
			</section>

			{!loading && !error && posts.length > 0 && (
				<section className="mx-auto max-w-7xl px-6 pb-10 sm:px-10">
					<div className="flex flex-wrap justify-center gap-2">
						{categories.map((category) => (
							<button
								key={category}
								type="button"
								onClick={() => setActiveCategory(category)}
								className={`border px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest transition-colors ${
									activeCategory === category
										? "border-ink bg-ink text-white"
										: "border-ink/15 bg-white text-ink/60 hover:border-ink/40 hover:text-ink"
								}`}
							>
								{category}
							</button>
						))}
					</div>
				</section>
			)}

			<section className="mx-auto max-w-7xl px-6 pb-28 sm:px-10 lg:px-12">
				{loading ? (
					<p className="py-20 text-center text-sm text-ink/50">Loading stories...</p>
				) : error ? (
					<p role="alert" className="py-20 text-center text-sm text-red-600">
						{error}
					</p>
				) : filtered.length ? (
					<div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
						{filtered.map((post) => (
							<Link
								key={post._id}
								to={`/blog/${post.slug}`}
								className="group flex flex-col"
							>
								<div className="aspect-[4/3] w-full overflow-hidden bg-[#f4f4f4]">
									{post.featuredImage && (
										<img
											src={post.featuredImage}
											alt={post.title}
											className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
										/>
									)}
								</div>
								<div className="mt-4 flex items-center gap-3">
									<span className="text-[10px] font-semibold uppercase tracking-widest text-brand-dark">
										{getCategory(post)}
									</span>
									{post.publishedAt && (
										<>
											<span className="text-[10px] text-ink/35">·</span>
											<span className="text-[10px] text-ink/45">
												{formatDate(post.publishedAt)}
											</span>
										</>
									)}
								</div>
								<h2 className="mt-2 text-base font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-brand-dark sm:text-lg">
									{post.title}
								</h2>
								{post.excerpt && (
									<p className="mt-2 text-xs leading-relaxed text-ink/60 sm:text-sm">
										{post.excerpt}
									</p>
								)}
								<div className="mt-4 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink transition-colors group-hover:text-brand-dark">
									Read more
									<ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.5} />
								</div>
							</Link>
						))}
					</div>
				) : (
					<p className="py-20 text-center text-sm text-ink/40">
						No published stories yet.
					</p>
				)}
			</section>
		</div>
	);
}
