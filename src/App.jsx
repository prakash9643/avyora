import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import HeroSlider from "./components/home/HeroSlider";
import NewArrivals from "./components/home/Newarrivals";
import ProductFeature from "./components/home/ProductFeature";
import Capsules from "./components/home/Capsules";
import NewsletterSignup from "./components/home/Newlettersignup";
import Introduction from "./components/home/Introduction";
import WhyAvyora from "./components/home/WhyAvyora";
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import ShopPage from "./components/shop/ShopPage";
import AboutPage from "./components/about/AboutPage";
import SupportPage from "./components/support/SupportPage";
import BlogPage from "./components/blog/BlogPage";
import BlogPostPage from "./components/blog/BlogPostPage";
import LoginPage from "./components/auth/LoginPage";
import RegisterPage from "./components/auth/RegisterPage";
import CustomerAccountCallbackPage from "./components/auth/CustomerAccountCallbackPage";
import CartPage from "./components/shop/CartPage";
import CheckoutPage from "./components/shop/CheckoutPage";
import OrderSuccessPage from "./components/shop/OrderSuccessPage";
import ProductDetailPage from "./components/shop/ProductDetailPage";
import CartDrawer from "./components/shop/CartDrawer";
import ProductDetailModal from "./components/shop/ProductDetailModal";
import AdminPanel from "./components/admin/AdminPanel";
import OrdersPage from "./components/orders/OrdersPage";
import PrivacyPolicyPage from "./components/legal/PrivacyPolicyPage";
import TermsPage from "./components/legal/TermsPage";
import ShippingReturnsPage from "./components/legal/ShippingReturnsPage";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import { ProductProvider } from "./context/ProductContext";

function ScrollToTop() {
	const { pathname } = useLocation();

	useEffect(() => {
		window.scrollTo(0, 0);
	}, [pathname]);

	return null;
}

function HomePage() {
	return (
		<>
			<HeroSlider />
			<Introduction />
			<NewArrivals />
			<ProductFeature />
			<Capsules />
			<WhyAvyora />
			<NewsletterSignup />
		</>
	);
}

function MainLayout() {
	return (
		<div className="relative min-h-screen bg-white">
			<ScrollToTop />
			<Header />

			<main className="pt-16">
				<Routes>
					<Route path="/" element={<HomePage />} />
					<Route path="/shop" element={<ShopPage />} />
					<Route path="/collections/:collectionHandle" element={<ShopPage />} />
					<Route path="/product/:productId" element={<ProductDetailPage />} />
					<Route path="/products/:productId" element={<ProductDetailPage />} />
					<Route path="/about" element={<AboutPage />} />
					<Route path="/support" element={<SupportPage />} />
					<Route path="/blog" element={<BlogPage />} />
					<Route path="/blog/:slug" element={<BlogPostPage />} />
					<Route path="/login" element={<LoginPage />} />
					<Route path="/register" element={<RegisterPage />} />
					<Route
						path="/account/callback"
						element={<CustomerAccountCallbackPage />}
					/>
					<Route path="/cart" element={<CartPage />} />
					<Route path="/checkout" element={<CheckoutPage />} />
					<Route path="/order-success" element={<OrderSuccessPage />} />
					<Route path="/orders" element={<OrdersPage />} />
					<Route path="/orders/:orderId" element={<OrdersPage />} />
					<Route path="/admin" element={<AdminPanel />} />
					<Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
					<Route path="/privacy" element={<PrivacyPolicyPage />} />
					<Route path="/terms" element={<TermsPage />} />
					<Route path="/terms-and-conditions" element={<TermsPage />} />
					<Route path="/shipping-returns" element={<ShippingReturnsPage />} />
					<Route path="/shipping-and-returns" element={<ShippingReturnsPage />} />
					<Route path="/shipping" element={<ShippingReturnsPage />} />
					<Route path="/returns" element={<ShippingReturnsPage />} />
					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</main>

			<CartDrawer />
			<ProductDetailModal />
			<Footer />
		</div>
	);
}

export default function App() {
	return (
		<BrowserRouter>
			<AuthProvider>
				<ProductProvider>
					<CartProvider>
						<MainLayout />
					</CartProvider>
				</ProductProvider>
			</AuthProvider>
		</BrowserRouter>
	);
}


