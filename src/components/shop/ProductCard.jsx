import { Link } from "react-router-dom";
import { ShoppingBag, Check } from "lucide-react";
import { useCart } from "../../context/useCart";
import { formatCurrency } from "../../utils/formatCurrency";

export default function ProductCard({ product }) {
	const { addToCart, isProductInCart, isUpdating } = useCart();
	const isInCart = isProductInCart(product, product.defaultVariantId);
	const unavailable = !product.availableForSale || !product.defaultVariantId;

	return (
		<div className="group relative flex flex-col bg-white">
			{/* Product Image Box linking directly to Product Details Page */}
			<Link
				to={`/product/${product.id}`}
				className="relative aspect-[4/5] w-full overflow-hidden block cursor-pointer"
			>
				<img
					src={product.imageUrl?.startsWith("http") || product.imageUrl?.startsWith("/") ? product.imageUrl : `/${product.imageUrl || "4.jpg"}`}
					alt={product.name}
					className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
				/>

				{/* Quick Add to Bag button overlay on hover / permanent badge when added */}
				<div className={`absolute right-3 bottom-3 transition-all duration-300 ${
					isInCart ? "opacity-100" : "opacity-0 group-hover:opacity-100"
				}`}>
					<button
						type="button"
						disabled={isInCart || unavailable || isUpdating}
						onClick={(e) => {
							e.preventDefault();
							e.stopPropagation();
							if (!isInCart && !unavailable) {
								addToCart(product, 1, product.defaultVariantId);
							}
						}}
						aria-label={
							unavailable
								? `${product.name} is unavailable`
								: isInCart
									? `${product.name} already in cart`
									: `Add ${product.name} to bag`
						}
						className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-all ${
							isInCart
								? "bg-emerald-600 text-white cursor-not-allowed opacity-95"
								: "bg-brand text-white hover:bg-brand-dark hover:scale-105 cursor-pointer"
						}`}
						title={isInCart ? "Added to Cart" : "Quick Add to Bag"}
					>
						{isInCart ? (
							<Check className="h-4 w-4" strokeWidth={2.5} />
						) : (
							<ShoppingBag className="h-4 w-4" />
						)}
					</button>
				</div>
			</Link>

			{/* Product Info below image */}
			<div className="mt-3.5 space-y-1">
				<Link
					to={`/product/${product.id}`}
					className="text-left text-sm font-medium text-ink transition-colors hover:text-brand block cursor-pointer"
				>
					{product.name}
				</Link>

				<div className="flex items-center gap-2 text-xs text-ink/70">
					<span className="font-medium text-ink">
						{product.price == null
							? "Unavailable"
							: formatCurrency(product.price, product.currencyCode)}
					</span>
					{product.originalPrice &&
						product.originalPrice > product.price && (
							<span className="text-ink/35 line-through">
								{formatCurrency(product.originalPrice, product.currencyCode)}
							</span>
						)}
				</div>
			</div>
		</div>
	);
}
