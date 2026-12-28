import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { postApi } from "../../api";

export default function BlogPostPage() {
	const { slug } = useParams();
	const [result, setResult] = useState({ slug: null, post: null, error: "" });

	useEffect(() => {
		let cancelled = false;
		postApi
			.getBySlug(slug)
			.then((response) => {
				if (!cancelled) {
					setResult({ slug, post: response.data?.data || null, error: "" });
				}
			})
			.catch((requestError) => {
				if (!cancelled) {
					setResult({
						slug,
						post: null,
						error:
							requestError.response?.data?.message ||
							"This story could not be found.",
					});
				}
			});
		return () => {
			cancelled = true;
		};
	}, [slug]);

	const loading = result.slug !== slug;
	const post = loading ? null : result.post;
	const error = loading ? "" : result.error;

	if (loading) {
		return <p className="py-32 text-center text-sm text-ink/50">Loading story...</p>;
	}
	if (error || !post) {
		return (
			<div className="mx-auto max-w-3xl px-6 py-32 text-center">
				<p role="alert" className="mb-6 text-sm text-ink/60">
					{error || "This story could not be found."}
				</p>
				<Link to="/blog" className="text-xs font-bold uppercase tracking-wider text-brand-dark">
					Back to stories
				</Link>
			</div>
		);
	}

	const category =
		typeof post.postCategory === "object"
			? post.postCategory?.name
			: post.category;

	return (
		<article className="mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16">
			<Link
				to="/blog"
				className="mb-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink/60 hover:text-ink"
			>
				<ArrowLeft className="h-4 w-4" />
				All stories
			</Link>
			{category && (
				<p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-dark">
					{category}
				</p>
			)}
			<h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl">
				{post.title}
			</h1>
			{post.publishedAt && (
				<p className="mt-4 text-xs text-ink/50">
					{new Date(post.publishedAt).toLocaleDateString("en-IN", {
						day: "numeric",
						month: "long",
						year: "numeric",
					})}
				</p>
			)}
			{post.featuredImage && (
				<img
					src={post.featuredImage}
					alt={post.title}
					className="mt-8 max-h-[560px] w-full object-cover"
				/>
			)}
			{post.excerpt && (
				<p className="mt-8 text-lg leading-relaxed text-ink/65">{post.excerpt}</p>
			)}
			<div className="mt-8 whitespace-pre-wrap text-base leading-8 text-ink/80">
				{post.content}
			</div>
		</article>
	);
}
