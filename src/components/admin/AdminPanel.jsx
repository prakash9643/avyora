import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
	ShieldCheck,
	Users,
	Package,
	ShoppingBag,
	DollarSign,
	ArrowLeft,
	Sparkles,
	AlertCircle,
	CheckCircle,
	RefreshCw,
	Key,
	Plus,
	Edit3,
	Trash2,
	Eye,
	X,
	Check,
	Truck,
	Clock,
	Search,
	Filter,
	ExternalLink,
	CreditCard,
	Banknote,
	UserCheck,
	UserX,
	UploadCloud,
	Image as ImageIcon,
	MessageSquare,
	MessageCircle,
	Send,
	Smartphone,
	Radio,
	Terminal,
	Settings2,
	FileText,
	CheckCircle2,
	Zap,
	Copy,
	RotateCcw,
	Mail,
	Download,
	Calendar,
	Tag,
	Percent,
	Ticket,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import api, { automationApi, contactApi, newsletterApi, orderApi, couponApi, postApi } from "../../api";
import uploadToUploadThing from "../../utils/uploadthing";

export default function AdminPanel() {
	const { user, isAuthenticated, isAdmin } = useAuth();
	const navigate = useNavigate();

	// Active Tab: "overview" | "orders" | "products" | "users" | "subscribers" | "refunds" | "system"
	const [activeTab, setActiveTab] = useState("overview");

	// Data States
	const [stats, setStats] = useState(null);
	const [orders, setOrders] = useState([]);
	const [products, setProducts] = useState([]);
	const [usersList, setUsersList] = useState([]);
	const [subscribers, setSubscribers] = useState([]);
	const [contactMessages, setContactMessages] = useState([]);
	const [contactMessagesLoading, setContactMessagesLoading] = useState(false);
	const [blogPosts, setBlogPosts] = useState([]);
	const [blogPostsLoading, setBlogPostsLoading] = useState(false);
	const [blogSaving, setBlogSaving] = useState(false);
	const [blogImageUploading, setBlogImageUploading] = useState(false);
	const [blogSearch, setBlogSearch] = useState("");
	const [blogModal, setBlogModal] = useState({ isOpen: false, mode: "create", data: null });
	const [blogForm, setBlogForm] = useState({
		title: "",
		slug: "",
		excerpt: "",
		content: "",
		featuredImage: "",
		status: "draft",
		seoTitle: "",
		seoDescription: "",
	});
	const [coupons, setCoupons] = useState([]);
	const [loading, setLoading] = useState(true);
	const [actionLoading, setActionLoading] = useState(false);
	const [error, setError] = useState("");
	const [successMsg, setSuccessMsg] = useState("");

	// Filters & Search
	const [orderFilter, setOrderFilter] = useState("all");
	const [orderSearch, setOrderSearch] = useState("");
	const [orderDatePreset, setOrderDatePreset] = useState("all");
	const [orderStartDate, setOrderStartDate] = useState("");
	const [orderEndDate, setOrderEndDate] = useState("");

	// Refunds Filter & Modal States
	const [refundFilter, setRefundFilter] = useState("all");
	const [refundSearch, setRefundSearch] = useState("");
	const [refundDatePreset, setRefundDatePreset] = useState("all");
	const [refundStartDate, setRefundStartDate] = useState("");
	const [refundEndDate, setRefundEndDate] = useState("");
	const [manualRefundModal, setManualRefundModal] = useState({
		isOpen: false,
		order: null,
		notes: "",
	});
	const [productSearch, setProductSearch] = useState("");
	const [userSearch, setUserSearch] = useState("");
	const [subscriberFilter, setSubscriberFilter] = useState("all");
	const [subscriberSearch, setSubscriberSearch] = useState("");
	const [newSubEmail, setNewSubEmail] = useState("");
	const [addingSub, setAddingSub] = useState(false);

	// Coupon States
	const [couponFilter, setCouponFilter] = useState("all");
	const [couponSearch, setCouponSearch] = useState("");
	const [couponSaving, setCouponSaving] = useState(false);
	const [deletingCouponId, setDeletingCouponId] = useState(null);
	const [couponModal, setCouponModal] = useState({
		isOpen: false,
		mode: "create", // "create" | "edit"
		data: null,
	});
	const [couponForm, setCouponForm] = useState({
		code: "",
		description: "",
		type: "percentage", // "percentage" | "fixed" | "free_shipping"
		value: 10,
		minOrderAmount: 0,
		maxDiscount: "",
		usageLimit: "",
		expiryDate: "",
		status: "active",
	});

	// Modals
	const [inspectOrder, setInspectOrder] = useState(null);
	const [productModal, setProductModal] = useState({
		isOpen: false,
		mode: "create", // "create" | "edit"
		data: null,
	});

	// New/Edit Product Form
	const [productForm, setProductForm] = useState({
		title: "",
		price: "",
		originalPrice: "",
		stock: 50,
		categoryName: "Botanical Blend",
		categoryKey: "juices",
		imageUrl: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k",
		description: "",
		brand: "Avyora",
		tagline: "Backed by Roots.",
	});

	// UploadThing Upload States
	const [uploadingImage, setUploadingImage] = useState(false);
	const [uploadError, setUploadError] = useState("");

	// WhatsApp Automation States
	const [automationSettings, setAutomationSettings] = useState(null);
	const [automationConnection, setAutomationConnection] = useState(null);
	const [notificationLogs, setNotificationLogs] = useState([]);
	const [automationLoading, setAutomationLoading] = useState(false);
	const [automationSaving, setAutomationSaving] = useState(false);
	const [testingWhatsApp, setTestingWhatsApp] = useState(false);
	const [testResult, setTestResult] = useState(null);
	const [testForm, setTestForm] = useState({
		event: "order_placed",
		recipient: "",
		amount: 999,
		live: false,
	});
	const [logFilter, setLogFilter] = useState("all");
	const [logSearch, setLogSearch] = useState("");
	const [manualTriggerEvent, setManualTriggerEvent] = useState("order_placed");
	const [manualTriggerLoading, setManualTriggerLoading] = useState(false);
	const [copiedField, setCopiedField] = useState("");

	const handleCopyText = (text, fieldName) => {
		if (!text) return;
		try {
			navigator.clipboard.writeText(String(text));
			setCopiedField(fieldName);
			setTimeout(() => setCopiedField(""), 2000);
		} catch (e) {
			console.warn("Failed to copy:", e);
		}
	};

	// Fetch all admin data
	const loadDashboardData = useCallback(async () => {
		if (!isAuthenticated || !isAdmin) {
			setLoading(false);
			return;
		}

		try {
			setLoading(true);
			setError("");

			// Fetch Stats
			try {
				const statsRes = await api.get("/order/stats");
				setStats(statsRes.data?.data || null);
			} catch (e) {
				console.warn("Could not fetch order stats:", e.message);
			}

			// Fetch Orders
			try {
				const ordersRes = await api.get("/order?limit=500");
				setOrders(ordersRes.data?.data || []);
			} catch (e) {
				console.warn("Could not fetch orders:", e.message);
			}

			// Fetch Products
			try {
				const productsRes = await api.get("/product?limit=100");
				setProducts(productsRes.data?.data || []);
			} catch (e) {
				console.warn("Could not fetch products:", e.message);
			}

			// Fetch Users
			try {
				const usersRes = await api.get("/user");
				setUsersList(usersRes.data?.data || []);
			} catch (e) {
				console.warn("Could not fetch users:", e.message);
			}

			// Fetch Newsletter Subscribers
			try {
				const subsRes = await newsletterApi.getSubscribers();
				setSubscribers(subsRes.data?.data || []);
			} catch (e) {
				console.warn("Could not fetch newsletter subscribers:", e.message);
			}

			// Fetch Coupons
			try {
				const couponsRes = await couponApi.getAll();
				setCoupons(couponsRes.data?.data || []);
			} catch (e) {
				console.warn("Could not fetch coupons:", e.message);
			}
		} catch (err) {
			setError(
				err.response?.data?.error ||
					err.response?.data?.message ||
					"Failed to load administrative records."
			);
		} finally {
			setLoading(false);
		}
	}, [isAuthenticated, isAdmin]);

	// Fetch WhatsApp automation settings and audit logs
	const loadAutomationData = useCallback(async () => {
		if (!isAuthenticated || !isAdmin) return;
		try {
			setAutomationLoading(true);
			const [settingsRes, logsRes] = await Promise.allSettled([
				automationApi.getSettings(),
				automationApi.getLogs(50),
			]);

			if (settingsRes.status === "fulfilled") {
				setAutomationSettings(settingsRes.value.data?.data || null);
				setAutomationConnection(settingsRes.value.data?.connection || null);
			} else {
				console.error("Failed to load WhatsApp automation settings:", settingsRes.reason);
			}
			if (logsRes.status === "fulfilled") {
				setNotificationLogs(logsRes.value.data?.data || []);
			}
		} catch (e) {
			console.warn("Could not load WhatsApp automation data:", e.message);
		} finally {
			setAutomationLoading(false);
		}
	}, [isAuthenticated, isAdmin]);

	useEffect(() => {
		loadDashboardData();
		loadAutomationData();
	}, [loadDashboardData, loadAutomationData]);

	// Refetch automation data when activeTab becomes 'automation'
	useEffect(() => {
		if (activeTab === "automation") {
			loadAutomationData();
		}
	}, [activeTab, loadAutomationData]);

	const loadContactMessages = useCallback(async () => {
		if (!isAuthenticated || !isAdmin) return;
		try {
			setContactMessagesLoading(true);
			const response = await contactApi.getAll();
			setContactMessages(response.data?.data || []);
		} catch (err) {
			setError(
				err.response?.data?.message ||
					err.response?.data?.error ||
					"Failed to load support messages."
			);
		} finally {
			setContactMessagesLoading(false);
		}
	}, [isAuthenticated, isAdmin]);

	useEffect(() => {
		if (activeTab === "support") {
			loadContactMessages();
		}
	}, [activeTab, loadContactMessages]);

	const loadBlogPosts = useCallback(async () => {
		if (!isAuthenticated || !isAdmin) return;
		try {
			setBlogPostsLoading(true);
			const response = await postApi.getAll();
			setBlogPosts(response.data?.data || []);
		} catch (err) {
			setError(
				err.response?.data?.message ||
					err.response?.data?.error ||
					"Failed to load blog posts."
			);
		} finally {
			setBlogPostsLoading(false);
		}
	}, [isAuthenticated, isAdmin]);

	// Toggle a lifecycle event trigger
	const handleToggleEvent = (eventKey) => {
		if (!automationSettings?.events?.[eventKey]) return;
		setAutomationSettings((prev) => ({
			...prev,
			events: {
				...prev.events,
				[eventKey]: {
					...prev.events[eventKey],
					enabled: !prev.events[eventKey].enabled,
				},
			},
		}));
	};

	// Save modified automation settings
	const handleSaveAutomationSettings = async () => {
		if (!automationSettings) return;
		try {
			setAutomationSaving(true);
			setError("");
			const res = await automationApi.updateSettings({
				events: automationSettings.events,
			});
			setAutomationSettings(res.data?.data || automationSettings);
			setSuccessMsg("WhatsApp automation triggers updated and saved successfully!");
			setTimeout(() => setSuccessMsg(""), 4000);
		} catch (err) {
			setError(
				err.response?.data?.message ||
					err.response?.data?.error ||
					"Failed to update WhatsApp automation settings."
			);
		} finally {
			setAutomationSaving(false);
		}
	};

	// Run interactive test notification (dry run or live)
	const handleRunWhatsAppTest = async (e) => {
		if (e) e.preventDefault();
		if (!testForm.recipient.trim()) {
			setError("Please provide a test recipient phone number (e.g. 9876543210)");
			return;
		}

		try {
			setTestingWhatsApp(true);
			setTestResult(null);
			setError("");

			const res = await automationApi.testNotification({
				event: testForm.event,
				recipient: testForm.recipient.trim(),
				amount: Number(testForm.amount) || 999,
				live: Boolean(testForm.live),
			});

			setTestResult(res.data);
			if (res.data?.mode === "live") {
				setSuccessMsg(
					`Test WhatsApp message dispatched via Meta! Message ID: ${res.data.messageId || "Accepted"}`
				);
				setTimeout(() => setSuccessMsg(""), 5000);
				loadAutomationData();
			}
		} catch (err) {
			console.error("WhatsApp test error:", err);
			setTestResult({
				error:
					err.response?.data?.message ||
					err.response?.data?.error ||
					err.message ||
					"Test failed",
			});
		} finally {
			setTestingWhatsApp(false);
		}
	};

	// Manually trigger WhatsApp notification for an existing order
	const handleTriggerOrderNotification = async (order, eventKey) => {
		const phone = order.contactPhone || order.shippingAddress?.phone;
		if (!phone) {
			setError("This order record does not contain a phone number to send WhatsApp update.");
			return;
		}

		try {
			setManualTriggerLoading(true);
			setError("");
			const res = await automationApi.testNotification({
				event: eventKey,
				recipient: phone,
				amount: order.totalAmount,
				live: true,
			});
			setSuccessMsg(
				`WhatsApp notification (${eventKey.replace("order_", "")}) sent to ${phone}!`
			);
			setTimeout(() => setSuccessMsg(""), 5000);
			loadAutomationData();
			loadDashboardData();
		} catch (err) {
			setError(
				err.response?.data?.message ||
					err.response?.data?.error ||
					"Could not trigger WhatsApp notification."
			);
		} finally {
			setManualTriggerLoading(false);
		}
	};

	// Generate WhatsApp direct chat link
	const getWhatsAppChatUrl = (rawPhone, order) => {
		if (!rawPhone) return "#";
		const cleanDigits = String(rawPhone).replace(/\D/g, "");
		const intlNumber = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
		const orderShortId = (order._id || "").toString().slice(-8).toUpperCase();
		const customerName = order.customerName || order.shippingAddress?.name || "Customer";
		const text = `Namaste ${customerName}, this is Avyora Botanical Dispensary regarding your Order #${orderShortId} for ₹${order.totalAmount} (Status: ${order.orderStatus}). How may we assist you with your holistic formulations today?`;
		return `https://wa.me/${intlNumber}?text=${encodeURIComponent(text)}`;
	};

	// Order Actions
	const handleUpdateOrderStatus = async (orderId, newStatus) => {
		try {
			setActionLoading(true);
			await api.put(`/order/${orderId}/status`, { orderStatus: newStatus });
			setSuccessMsg(`Order status updated to "${newStatus}"`);
			setTimeout(() => setSuccessMsg(""), 4000);
			loadDashboardData();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to update order status");
		} finally {
			setActionLoading(false);
		}
	};

	const handleMarkOrderPaid = async (orderId) => {
		try {
			setActionLoading(true);
			await api.put(`/order/${orderId}/pay`);
			setSuccessMsg("Order successfully marked as Paid!");
			setTimeout(() => setSuccessMsg(""), 4000);
			loadDashboardData();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to mark order as paid");
		} finally {
			setActionLoading(false);
		}
	};

	const handleDeleteOrder = async (orderId) => {
		if (!window.confirm("Are you sure you want to delete this order record?"))
			return;
		try {
			setActionLoading(true);
			await api.delete(`/order/${orderId}`);
			setSuccessMsg("Order record deleted");
			setTimeout(() => setSuccessMsg(""), 4000);
			loadDashboardData();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to delete order");
		} finally {
			setActionLoading(false);
		}
	};

	// Product Actions
	const handleImageFileUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!file.type.startsWith("image/")) {
			setUploadError("Please select a valid image file (PNG, JPG, WebP, etc.)");
			return;
		}

		if (file.size > 10 * 1024 * 1024) {
			setUploadError("Image size must be under 10MB");
			return;
		}

		try {
			setUploadingImage(true);
			setUploadError("");
			const result = await uploadToUploadThing(file);
			if (result?.url) {
				setProductForm((prev) => ({
					...prev,
					imageUrl: result.url,
				}));
				setSuccessMsg("Image uploaded to UploadThing successfully!");
				setTimeout(() => setSuccessMsg(""), 3500);
			}
		} catch (err) {
			console.error("UploadThing upload failed:", err);
			setUploadError(err.message || "Failed to upload image to UploadThing.");
		} finally {
			setUploadingImage(false);
		}
	};

	const handleOpenCreateProduct = () => {
		setUploadError("");
		setUploadingImage(false);
		setProductForm({
			title: "",
			price: "",
			originalPrice: "",
			stock: 50,
			categoryName: "Botanical Blend",
			categoryKey: "juices",
			imageUrl: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k",
			description: "",
			brand: "Avyora",
			tagline: "Backed by Roots.",
		});
		setProductModal({ isOpen: true, mode: "create", data: null });
	};

	const handleOpenEditProduct = (prod) => {
		setUploadError("");
		setUploadingImage(false);
		setProductForm({
			title: prod.title || prod.name || "",
			price: prod.price || "",
			originalPrice: prod.originalPrice || "",
			stock: prod.stock !== undefined ? prod.stock : 50,
			categoryName: prod.categoryName || "Botanical Blend",
			categoryKey: prod.categoryKey || "juices",
			imageUrl: prod.imageUrl || prod.images?.[0]?.url || "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k",
			description: prod.description || "",
			brand: prod.brand || "Avyora",
			tagline: prod.tagline || "Backed by Roots.",
		});
		setProductModal({ isOpen: true, mode: "edit", data: prod });
	};

	const handleSaveProduct = async (e) => {
		e.preventDefault();
		try {
			setActionLoading(true);
			const payload = {
				name: productForm.title,
				title: productForm.title,
				price: Number(productForm.price),
				originalPrice: productForm.originalPrice
					? Number(productForm.originalPrice)
					: Number(productForm.price) * 1.3,
				stock: Number(productForm.stock) || 0,
				categoryName: productForm.categoryName,
				categoryKey: productForm.categoryKey,
				image: productForm.imageUrl,
				imageUrl: productForm.imageUrl,
				description: productForm.description,
				brand: productForm.brand,
				tagline: productForm.tagline,
			};

			if (productModal.mode === "create") {
				await api.post("/product", payload);
				setSuccessMsg(`Product "${productForm.title}" added to catalog`);
			} else {
				await api.put(`/product/${productModal.data._id}`, payload);
				setSuccessMsg(`Product "${productForm.title}" updated successfully`);
			}

			setProductModal({ isOpen: false, mode: "create", data: null });
			setTimeout(() => setSuccessMsg(""), 4000);
			loadDashboardData();
		} catch (err) {
			setError(
				err.response?.data?.message ||
					err.response?.data?.error ||
					"Failed to save product"
			);
		} finally {
			setActionLoading(false);
		}
	};

	const handleDeleteProduct = async (productId) => {
		if (
			!window.confirm("Are you sure you want to delete this product from catalog?")
		)
			return;
		try {
			setActionLoading(true);
			await api.delete(`/product/${productId}`);
			setSuccessMsg("Product deleted successfully");
			setTimeout(() => setSuccessMsg(""), 4000);
			loadDashboardData();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to delete product");
		} finally {
			setActionLoading(false);
		}
	};

	// Coupon Actions
	const handleOpenCreateCoupon = () => {
		setCouponForm({
			code: "",
			description: "",
			type: "percentage",
			value: 10,
			minOrderAmount: 0,
			maxDiscount: "",
			usageLimit: "",
			expiryDate: "",
			status: "active",
		});
		setCouponModal({ isOpen: true, mode: "create", data: null });
	};

	const handleOpenEditCoupon = (coupon) => {
		setCouponForm({
			code: coupon.code,
			description: coupon.description || "",
			type: coupon.type,
			value: coupon.value,
			minOrderAmount: coupon.minOrderAmount || 0,
			maxDiscount: coupon.maxDiscount || "",
			usageLimit: coupon.usageLimit || "",
			expiryDate: coupon.expiryDate
				? new Date(coupon.expiryDate).toISOString().slice(0, 10)
				: "",
			status: coupon.status || "active",
		});
		setCouponModal({ isOpen: true, mode: "edit", data: coupon });
	};

	const handleSaveCoupon = async (e) => {
		e.preventDefault();
		try {
			setCouponSaving(true);
			setError("");
			const payload = {
				code: couponForm.code.trim().toUpperCase(),
				description: couponForm.description?.trim() || "",
				type: couponForm.type,
				value: Number(couponForm.value) || 0,
				minOrderAmount: Number(couponForm.minOrderAmount) || 0,
				status: couponForm.status || "active",
			};
			if (couponForm.maxDiscount) {
				payload.maxDiscount = Number(couponForm.maxDiscount);
			}
			if (couponForm.usageLimit) {
				payload.usageLimit = Number(couponForm.usageLimit);
			}
			if (couponForm.expiryDate) {
				payload.expiryDate = new Date(couponForm.expiryDate).toISOString();
			}

			if (couponModal.mode === "create") {
				await couponApi.create(payload);
				setSuccessMsg(`Coupon "${payload.code}" created successfully!`);
			} else {
				await couponApi.update(couponModal.data._id, payload);
				setSuccessMsg(`Coupon "${payload.code}" updated successfully!`);
			}

			setCouponModal({ isOpen: false, mode: "create", data: null });
			setTimeout(() => setSuccessMsg(""), 4000);
			const res = await couponApi.getAll();
			setCoupons(res.data?.data || []);
		} catch (err) {
			setError(
				err.response?.data?.message ||
					err.response?.data?.error ||
					"Failed to save coupon.",
			);
		} finally {
			setCouponSaving(false);
		}
	};

	const handleToggleCouponStatus = async (coupon) => {
		try {
			setActionLoading(true);
			const newStatus = coupon.status === "active" ? "inactive" : "active";
			await couponApi.update(coupon._id, { status: newStatus });
			setCoupons((prev) =>
				prev.map((c) =>
					c._id === coupon._id ? { ...c, status: newStatus } : c,
				),
			);
			setSuccessMsg(
				`Coupon "${coupon.code}" is now ${newStatus.toUpperCase()}`,
			);
			setTimeout(() => setSuccessMsg(""), 3000);
		} catch (err) {
			setError(
				err.response?.data?.message || "Failed to update coupon status.",
			);
		} finally {
			setActionLoading(false);
		}
	};

	const handleDeleteCoupon = async (coupon) => {
		if (
			!window.confirm(
				`Are you sure you want to permanently delete coupon "${coupon.code}"?`,
			)
		)
			return;
		try {
			setDeletingCouponId(coupon._id);
			await couponApi.delete(coupon._id);
			setCoupons((prev) => prev.filter((c) => c._id !== coupon._id));
			setSuccessMsg(`Coupon "${coupon.code}" deleted permanently.`);
			setTimeout(() => setSuccessMsg(""), 3000);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to delete coupon.");
		} finally {
			setDeletingCouponId(null);
		}
	};

	// User Actions
	const handleToggleUserRole = async (targetUser) => {
		const newRole = targetUser.role === "admin" ? "user" : "admin";
		if (
			!window.confirm(
				`Change role of "${targetUser.firstName || targetUser.email}" to ${newRole.toUpperCase()}?`
			)
		)
			return;

		try {
			setActionLoading(true);
			await api.put(`/user/${targetUser._id}`, { role: newRole });
			setSuccessMsg(`User role updated to ${newRole}`);
			setTimeout(() => setSuccessMsg(""), 4000);
			loadDashboardData();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to update user role");
		} finally {
			setActionLoading(false);
		}
	};

	const handleDeleteUser = async (userId) => {
		if (!window.confirm("Permanently delete this user account?")) return;
		try {
			setActionLoading(true);
			await api.delete(`/user/${userId}`);
			setSuccessMsg("User account deleted");
			setTimeout(() => setSuccessMsg(""), 4000);
			loadDashboardData();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to delete user");
		} finally {
			setActionLoading(false);
		}
	};

	// Newsletter Subscriber Actions
	const filteredSubscribers = subscribers.filter((sub) => {
		const matchesSearch =
			!subscriberSearch ||
			sub.email?.toLowerCase().includes(subscriberSearch.toLowerCase()) ||
			(sub.source && sub.source.toLowerCase().includes(subscriberSearch.toLowerCase()));
		const matchesFilter =
			subscriberFilter === "all" ||
			sub.status === subscriberFilter;
		return matchesSearch && matchesFilter;
	});

	const handleExportSubscribersCSV = () => {
		const listToExport = filteredSubscribers;
		if (!listToExport || listToExport.length === 0) {
			setError("No subscribers found to export.");
			return;
		}

		const headers = ["Email", "Status", "Acquisition Source", "Subscribed Date", "Last Updated"];
		const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

		const csvRows = [
			headers.map(escapeCsv).join(","),
			...listToExport.map((sub) => [
				escapeCsv(sub.email),
				escapeCsv(sub.status || "active"),
				escapeCsv(sub.source || "website"),
				escapeCsv(new Date(sub.createdAt).toLocaleString("en-IN")),
				escapeCsv(new Date(sub.updatedAt || sub.createdAt).toLocaleString("en-IN")),
			].join(",")),
		];

		const blob = new Blob(["\uFEFF" + csvRows.join("\r\n")], {
			type: "text/csv;charset=utf-8;",
		});
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.setAttribute(
			"download",
			`avyora-newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`
		);
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);
		setSuccessMsg(`Exported ${listToExport.length} subscriber(s) to CSV.`);
		setTimeout(() => setSuccessMsg(""), 4000);
	};

	const handleToggleSubscriberStatus = async (sub) => {
		const newStatus = sub.status === "active" ? "unsubscribed" : "active";
		try {
			setActionLoading(true);
			await newsletterApi.updateSubscriber(sub._id, { status: newStatus });
			setSubscribers((prev) =>
				prev.map((s) => (s._id === sub._id ? { ...s, status: newStatus } : s))
			);
			setSuccessMsg(`Subscriber marked as ${newStatus}`);
			setTimeout(() => setSuccessMsg(""), 4000);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to update subscriber status");
		} finally {
			setActionLoading(false);
		}
	};

	const handleDeleteSubscriber = async (id, email) => {
		if (!window.confirm(`Are you sure you want to permanently remove "${email}" from the newsletter?`)) {
			return;
		}
		try {
			setActionLoading(true);
			await newsletterApi.deleteSubscriber(id);
			setSubscribers((prev) => prev.filter((s) => s._id !== id));
			setSuccessMsg("Subscriber deleted successfully");
			setTimeout(() => setSuccessMsg(""), 4000);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to delete subscriber");
		} finally {
			setActionLoading(false);
		}
	};

	const handleDeleteContactMessage = async (message) => {
		if (!window.confirm(`Delete the support message from "${message.name}"?`)) {
			return;
		}
		try {
			setActionLoading(true);
			await contactApi.delete(message._id);
			setContactMessages((previous) =>
				previous.filter((item) => item._id !== message._id)
			);
			setSuccessMsg("Support message deleted");
			setTimeout(() => setSuccessMsg(""), 4000);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to delete support message");
		} finally {
			setActionLoading(false);
		}
	};

	const openBlogModal = (post = null) => {
		setUploadError("");
		setBlogModal({
			isOpen: true,
			mode: post ? "edit" : "create",
			data: post,
		});
		setBlogForm(
			post
				? {
						title: post.title || "",
						slug: post.slug || "",
						excerpt: post.excerpt || "",
						content: post.content || "",
						featuredImage: post.featuredImage || "",
						status: post.status || "draft",
						seoTitle: post.seoTitle || "",
						seoDescription: post.seoDescription || "",
				  }
				: {
						title: "",
						slug: "",
						excerpt: "",
						content: "",
						featuredImage: "",
						status: "draft",
						seoTitle: "",
						seoDescription: "",
				  }
		);
	};

	const handleBlogImageUpload = async (event) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			setUploadError("Please select a valid image file.");
			return;
		}
		try {
			setBlogImageUploading(true);
			setUploadError("");
			const result = await uploadToUploadThing(file);
			setBlogForm((previous) => ({ ...previous, featuredImage: result.url }));
		} catch (uploadFailure) {
			console.error("Blog image upload failed:", uploadFailure);
			setUploadError(uploadFailure.message || "Failed to upload blog image.");
		} finally {
			setBlogImageUploading(false);
		}
	};

	const handleSaveBlog = async (event) => {
		event.preventDefault();
		const payload = { ...blogForm };
		payload.slug =
			payload.slug.trim() ||
			payload.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
		if (!payload.featuredImage) delete payload.featuredImage;
		if (payload.status === "published" && blogModal.mode === "create") {
			payload.publishedAt = new Date().toISOString();
		}
		try {
			setBlogSaving(true);
			setError("");
			if (blogModal.mode === "create") {
				await postApi.create(payload);
			} else {
				await postApi.update(blogModal.data._id, payload);
			}
			setBlogModal({ isOpen: false, mode: "create", data: null });
			setSuccessMsg(`Blog post ${blogModal.mode === "create" ? "created" : "updated"} successfully.`);
			setTimeout(() => setSuccessMsg(""), 4000);
			loadBlogPosts();
		} catch (err) {
			setError(
				err.response?.data?.message ||
					err.response?.data?.error ||
					"Failed to save blog post."
			);
		} finally {
			setBlogSaving(false);
		}
	};

	const handleDeleteBlog = async (post) => {
		if (!window.confirm(`Permanently delete "${post.title}"?`)) return;
		try {
			setActionLoading(true);
			await postApi.delete(post._id);
			setBlogPosts((previous) => previous.filter((item) => item._id !== post._id));
			setSuccessMsg("Blog post deleted.");
			setTimeout(() => setSuccessMsg(""), 4000);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to delete blog post.");
		} finally {
			setActionLoading(false);
		}
	};

	const handleAddSubscriber = async (e) => {
		e.preventDefault();
		if (!newSubEmail.trim()) return;
		try {
			setAddingSub(true);
			const res = await newsletterApi.subscribe(newSubEmail.trim(), "admin");
			const created = res.data?.data;
			if (created) {
				setSubscribers((prev) => {
					const exists = prev.some((s) => s._id === created._id || s.email === created.email);
					if (exists) {
						return prev.map((s) => (s.email === created.email ? created : s));
					}
					return [created, ...prev];
				});
			}
			setNewSubEmail("");
			setSuccessMsg(`Added ${newSubEmail.trim()} to newsletter subscribers`);
			setTimeout(() => setSuccessMsg(""), 4000);
		} catch (err) {
			setError(err.response?.data?.message || "Failed to add subscriber");
		} finally {
			setAddingSub(false);
		}
	};

	// Access denied state for non-admins
	if (!isAuthenticated || !isAdmin) {
		return (
			<div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-gradient-to-b from-gray-50 to-white">
				<div className="max-w-md w-full rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xl">
					<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 mb-5">
						<AlertCircle className="h-7 w-7" />
					</div>
					<h1 className="text-xl font-bold text-ink">Access Restricted</h1>
					<p className="mt-2 text-xs sm:text-sm text-ink/60">
						You must have administrator privileges to view this portal.
					</p>

					<div className="mt-6 flex flex-col gap-2.5">
						<Link
							to="/login"
							state={{ from: "/admin" }}
							className="w-full rounded-xl bg-ink py-3 px-4 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-brand"
						>
							Log In as Admin
						</Link>
						<Link
							to="/"
							className="w-full rounded-xl border border-ink/15 py-3 px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink/5"
						>
							Return to Home
						</Link>
					</div>
				</div>
			</div>
		);
	}

	// Filtered Views
	const filteredOrders = orders.filter((o) => {
		const matchFilter =
			orderFilter === "all" ||
			o.orderStatus === orderFilter ||
			o.paymentStatus === orderFilter ||
			o.paymentMethod === orderFilter;

		const q = orderSearch.toLowerCase().trim();
		const matchSearch =
			!q ||
			(o.customerName && o.customerName.toLowerCase().includes(q)) ||
			(o.contactEmail && o.contactEmail.toLowerCase().includes(q)) ||
			(o.contactPhone && o.contactPhone.includes(q)) ||
			(o.orderId && o.orderId.toLowerCase().includes(q)) ||
			(o._id && o._id.toString().toLowerCase().includes(q));

		// Date filtering
		let matchDate = true;
		if (orderStartDate) {
			const start = new Date(orderStartDate);
			start.setHours(0, 0, 0, 0);
			if (new Date(o.createdAt) < start) {
				matchDate = false;
			}
		}
		if (orderEndDate) {
			const end = new Date(orderEndDate);
			end.setHours(23, 59, 59, 999);
			if (new Date(o.createdAt) > end) {
				matchDate = false;
			}
		}

		return matchFilter && matchSearch && matchDate;
	});

	// Date Preset Handler for Orders
	const handleDatePresetChange = (preset) => {
		setOrderDatePreset(preset);
		const today = new Date();
		const formatDate = (d) => {
			const year = d.getFullYear();
			const month = String(d.getMonth() + 1).padStart(2, "0");
			const day = String(d.getDate()).padStart(2, "0");
			return `${year}-${month}-${day}`;
		};

		if (preset === "all") {
			setOrderStartDate("");
			setOrderEndDate("");
		} else if (preset === "today") {
			const t = formatDate(today);
			setOrderStartDate(t);
			setOrderEndDate(t);
		} else if (preset === "yesterday") {
			const y = new Date();
			y.setDate(y.getDate() - 1);
			const yStr = formatDate(y);
			setOrderStartDate(yStr);
			setOrderEndDate(yStr);
		} else if (preset === "7days") {
			const past7 = new Date();
			past7.setDate(past7.getDate() - 6);
			setOrderStartDate(formatDate(past7));
			setOrderEndDate(formatDate(today));
		} else if (preset === "30days") {
			const past30 = new Date();
			past30.setDate(past30.getDate() - 29);
			setOrderStartDate(formatDate(past30));
			setOrderEndDate(formatDate(today));
		} else if (preset === "this_month") {
			const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
			setOrderStartDate(formatDate(firstDay));
			setOrderEndDate(formatDate(today));
		}
	};

	const handleResetDateFilter = () => {
		setOrderDatePreset("all");
		setOrderStartDate("");
		setOrderEndDate("");
	};

	// Export Filtered Orders to CSV
	const handleExportOrdersCSV = () => {
		const listToExport = filteredOrders;
		if (!listToExport || listToExport.length === 0) {
			setError("No orders found matching your active filter criteria to export.");
			setTimeout(() => setError(""), 4000);
			return;
		}

		const headers = [
			"Order ID",
			"Full Mongo ID",
			"Order Date",
			"Order Time",
			"Customer Name",
			"Contact Email",
			"Contact Phone",
			"Shipping Address",
			"City",
			"State",
			"PIN Code",
			"Country",
			"Items Summary",
			"Total Items Count",
			"Subtotal (INR)",
			"Shipping Fee (INR)",
			"Total Amount (INR)",
			"Payment Method",
			"Payment Status",
			"Is Paid",
			"Order Status",
			"Razorpay Order ID",
			"Razorpay Payment ID",
			"Paid Date",
			"Shipped Date",
			"Delivered Date",
		];

		const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

		const csvRows = [
			headers.map(escapeCsv).join(","),
			...listToExport.map((o) => {
				const orderDate = o.createdAt ? new Date(o.createdAt) : null;
				const formattedDate = orderDate
					? orderDate.toLocaleDateString("en-IN", {
							year: "numeric",
							month: "short",
							day: "numeric",
					  })
					: "";
				const formattedTime = orderDate
					? orderDate.toLocaleTimeString("en-IN", {
							hour: "2-digit",
							minute: "2-digit",
							second: "2-digit",
					  })
					: "";

				const itemsSummary = (o.items || [])
					.map(
						(item) =>
							`${item.title || "Remedy"} (Qty: ${item.quantity || 1}, ₹${item.price || 0})`
					)
					.join(" | ");

				const totalItemsCount = (o.items || []).reduce(
					(sum, it) => sum + (Number(it.quantity) || 1),
					0
				);

				const addr = o.shippingAddress || {};
				const fullAddress = [addr.addressLine1, addr.addressLine2]
					.filter(Boolean)
					.join(", ");

				return [
					escapeCsv(`#${o._id.toString().slice(-8).toUpperCase()}`),
					escapeCsv(o._id),
					escapeCsv(formattedDate),
					escapeCsv(formattedTime),
					escapeCsv(o.customerName || addr.name || "Customer"),
					escapeCsv(o.contactEmail || addr.email || ""),
					escapeCsv(o.contactPhone || addr.phone || ""),
					escapeCsv(fullAddress),
					escapeCsv(addr.city || ""),
					escapeCsv(addr.state || ""),
					escapeCsv(addr.pinCode || ""),
					escapeCsv(addr.country || "India"),
					escapeCsv(itemsSummary),
					escapeCsv(totalItemsCount),
					escapeCsv(o.subTotal ?? (o.totalAmount || 0)),
					escapeCsv(o.shippingCharge ?? 0),
					escapeCsv(o.totalAmount || 0),
					escapeCsv(o.paymentMethod ? o.paymentMethod.toUpperCase() : "COD"),
					escapeCsv(o.paymentStatus || "pending"),
					escapeCsv(o.isPaid || o.paymentStatus === "paid" ? "Yes" : "No"),
					escapeCsv(o.orderStatus || "pending"),
					escapeCsv(o.razorpayOrderId || ""),
					escapeCsv(o.razorpayPaymentId || ""),
					escapeCsv(o.paidAt ? new Date(o.paidAt).toLocaleString("en-IN") : ""),
					escapeCsv(o.shippedAt ? new Date(o.shippedAt).toLocaleString("en-IN") : ""),
					escapeCsv(o.deliveredAt ? new Date(o.deliveredAt).toLocaleString("en-IN") : ""),
				].join(",");
			}),
		];

		const blob = new Blob(["\uFEFF" + csvRows.join("\r\n")], {
			type: "text/csv;charset=utf-8;",
		});
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		const dateSuffix = new Date().toISOString().slice(0, 10);
		link.setAttribute("download", `avyora-orders-${orderFilter}-${dateSuffix}.csv`);
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);

		setSuccessMsg(`Successfully exported ${listToExport.length} filtered order(s) to CSV.`);
		setTimeout(() => setSuccessMsg(""), 4000);
	};

	const filteredProducts = products.filter((p) => {
		const q = productSearch.toLowerCase().trim();
		if (!q) return true;
		return (
			(p.title && p.title.toLowerCase().includes(q)) ||
			(p.name && p.name.toLowerCase().includes(q)) ||
			(p.categoryName && p.categoryName.toLowerCase().includes(q)) ||
			(p.slug && p.slug.toLowerCase().includes(q))
		);
	});

	const filteredUsers = usersList.filter((u) => {
		const q = userSearch.toLowerCase().trim();
		if (!q) return true;
		return (
			(u.firstName && u.firstName.toLowerCase().includes(q)) ||
			(u.lastName && u.lastName.toLowerCase().includes(q)) ||
			(u.email && u.email.toLowerCase().includes(q)) ||
			(u.phone && u.phone.includes(q))
		);
	});

	const filteredCoupons = coupons.filter((c) => {
		if (couponFilter === "active" && c.status !== "active") return false;
		if (couponFilter === "inactive" && c.status !== "inactive") return false;
		if (["percentage", "fixed", "free_shipping"].includes(couponFilter)) {
			if (c.type !== couponFilter) return false;
		}
		if (couponSearch.trim()) {
			const q = couponSearch.toLowerCase().trim();
			const matchCode = c.code && c.code.toLowerCase().includes(q);
			const matchDesc = c.description && c.description.toLowerCase().includes(q);
			return matchCode || matchDesc;
		}
		return true;
	});

	// Filtered Refunds View (All cancelled orders)
	const cancelledOrders = orders.filter((o) => o.orderStatus === "cancelled");

	const filteredRefunds = cancelledOrders.filter((o) => {
		const matchFilter =
			refundFilter === "all" ||
			o.refundStatus === refundFilter ||
			(refundFilter === "pending" && (o.refundStatus === "pending" || (!o.refundStatus && (o.isPaid || o.paymentStatus === "paid")))) ||
			(refundFilter === "processed" && (o.refundStatus === "processed" || o.paymentStatus === "refunded")) ||
			(refundFilter === "manual" && o.refundStatus === "manual") ||
			(refundFilter === "failed" && o.refundStatus === "failed") ||
			(refundFilter === "not_applicable" && (o.refundStatus === "not_applicable" || o.paymentMethod === "cod"));

		const q = refundSearch.toLowerCase().trim();
		const matchSearch =
			!q ||
			(o.customerName && o.customerName.toLowerCase().includes(q)) ||
			(o.contactEmail && o.contactEmail.toLowerCase().includes(q)) ||
			(o.contactPhone && o.contactPhone.includes(q)) ||
			(o.orderId && o.orderId.toLowerCase().includes(q)) ||
			(o.refundId && o.refundId.toLowerCase().includes(q)) ||
			(o._id && o._id.toString().toLowerCase().includes(q));

		let matchDate = true;
		const cancelDate = o.cancelledAt || o.updatedAt || o.createdAt;
		if (refundStartDate) {
			const start = new Date(refundStartDate);
			start.setHours(0, 0, 0, 0);
			if (new Date(cancelDate) < start) matchDate = false;
		}
		if (refundEndDate) {
			const end = new Date(refundEndDate);
			end.setHours(23, 59, 59, 999);
			if (new Date(cancelDate) > end) matchDate = false;
		}

		return matchFilter && matchSearch && matchDate;
	});

	// Date Preset Handler for Refunds
	const handleDatePresetChangeRefunds = (preset) => {
		setRefundDatePreset(preset);
		const today = new Date();
		const formatDate = (d) => {
			const year = d.getFullYear();
			const month = String(d.getMonth() + 1).padStart(2, "0");
			const day = String(d.getDate()).padStart(2, "0");
			return `${year}-${month}-${day}`;
		};

		if (preset === "all") {
			setRefundStartDate("");
			setRefundEndDate("");
		} else if (preset === "today") {
			const t = formatDate(today);
			setRefundStartDate(t);
			setRefundEndDate(t);
		} else if (preset === "yesterday") {
			const y = new Date();
			y.setDate(y.getDate() - 1);
			const yStr = formatDate(y);
			setRefundStartDate(yStr);
			setRefundEndDate(yStr);
		} else if (preset === "7days") {
			const past7 = new Date();
			past7.setDate(past7.getDate() - 6);
			setRefundStartDate(formatDate(past7));
			setRefundEndDate(formatDate(today));
		} else if (preset === "30days") {
			const past30 = new Date();
			past30.setDate(past30.getDate() - 29);
			setRefundStartDate(formatDate(past30));
			setRefundEndDate(formatDate(today));
		} else if (preset === "this_month") {
			const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
			setRefundStartDate(formatDate(firstDay));
			setRefundEndDate(formatDate(today));
		}
	};

	const handleResetDateFilterRefunds = () => {
		setRefundDatePreset("all");
		setRefundStartDate("");
		setRefundEndDate("");
	};

	// Trigger Gateway Refund with Confirmation (As requested!)
	const handleTriggerRazorpayRefund = async (order) => {
		const shortId = (order._id || "").toString().slice(-8).toUpperCase();
		const custName = order.customerName || order.shippingAddress?.name || "Customer";
		const amount = order.totalAmount || 0;

		const confirmed = window.confirm(
			`Are you sure you want to process a refund for Order #${shortId}?\n\n` +
				`Customer: ${custName}\n` +
				`Refund Amount: ₹${amount}\n` +
				`Razorpay Payment ID: ${order.razorpayPaymentId || "N/A"}\n\n` +
				`This action will immediately trigger the Razorpay API to return ₹${amount} back to the customer's original payment method.`
		);

		if (!confirmed) return;

		try {
			setActionLoading(true);
			setError("");
			const res = await orderApi.processRefund(order._id);
			setSuccessMsg(res.data?.message || `Refund of ₹${amount} initiated successfully via Razorpay!`);
			setTimeout(() => setSuccessMsg(""), 5000);
			loadDashboardData();
		} catch (err) {
			console.error("Refund processing error:", err);
			setError(
				err.response?.data?.message ||
					err.message ||
					"Failed to process Razorpay refund. Check gateway credentials or refund manually."
			);
		} finally {
			setActionLoading(false);
		}
	};

	// Mark Order as Manually Refunded
	const handleSaveManualRefund = async (e) => {
		e.preventDefault();
		if (!manualRefundModal.order) return;

		const shortId = (manualRefundModal.order._id || "").toString().slice(-8).toUpperCase();
		const confirmed = window.confirm(
			`Confirm manual refund for Order #${shortId}?\n\n` +
				`Amount: ₹${manualRefundModal.order.totalAmount || 0}\n` +
				`Notes: "${manualRefundModal.notes || "Offline / UPI transfer"}"`
		);

		if (!confirmed) return;

		try {
			setActionLoading(true);
			setError("");
			await orderApi.markManualRefund(manualRefundModal.order._id, {
				notes: manualRefundModal.notes,
			});
			setSuccessMsg(`Order #${shortId} marked as manually refunded.`);
			setTimeout(() => setSuccessMsg(""), 4000);
			setManualRefundModal({ isOpen: false, order: null, notes: "" });
			loadDashboardData();
		} catch (err) {
			setError(err.response?.data?.message || "Failed to mark manual refund.");
		} finally {
			setActionLoading(false);
		}
	};

	// Export Filtered Refunds to CSV
	const handleExportRefundsCSV = () => {
		const listToExport = filteredRefunds;
		if (!listToExport || listToExport.length === 0) {
			setError("No refunds found matching your active filter criteria to export.");
			setTimeout(() => setError(""), 4000);
			return;
		}

		const headers = [
			"Order ID",
			"Full Mongo ID",
			"Order Date",
			"Cancellation Date",
			"Customer Name",
			"Contact Email",
			"Contact Phone",
			"Total Amount (INR)",
			"Payment Method",
			"Payment Status",
			"Refund Status",
			"Refund Amount (INR)",
			"Razorpay Refund ID",
			"Razorpay Payment ID",
			"Refund Error (if any)",
			"Manual Notes",
			"Refunded At",
		];

		const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

		const csvRows = [
			headers.map(escapeCsv).join(","),
			...listToExport.map((o) => {
				const orderDate = o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-IN") : "";
				const cancelDate = o.cancelledAt
					? new Date(o.cancelledAt).toLocaleString("en-IN")
					: o.updatedAt
					? new Date(o.updatedAt).toLocaleString("en-IN")
					: "";

				return [
					escapeCsv(`#${o._id.toString().slice(-8).toUpperCase()}`),
					escapeCsv(o._id),
					escapeCsv(orderDate),
					escapeCsv(cancelDate),
					escapeCsv(o.customerName || o.shippingAddress?.name || "Customer"),
					escapeCsv(o.contactEmail || o.shippingAddress?.email || ""),
					escapeCsv(o.contactPhone || o.shippingAddress?.phone || ""),
					escapeCsv(o.totalAmount || 0),
					escapeCsv(o.paymentMethod ? o.paymentMethod.toUpperCase() : "COD"),
					escapeCsv(o.paymentStatus || "pending"),
					escapeCsv(o.refundStatus || "none"),
					escapeCsv(o.refundAmount || (o.isPaid ? o.totalAmount : 0)),
					escapeCsv(o.refundId || ""),
					escapeCsv(o.razorpayPaymentId || ""),
					escapeCsv(o.refundError || ""),
					escapeCsv(o.refundNotes || ""),
					escapeCsv(o.refundedAt ? new Date(o.refundedAt).toLocaleString("en-IN") : ""),
				].join(",");
			}),
		];

		const blob = new Blob(["\uFEFF" + csvRows.join("\r\n")], {
			type: "text/csv;charset=utf-8;",
		});
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		const dateSuffix = new Date().toISOString().slice(0, 10);
		link.setAttribute("download", `avyora-refunds-${refundFilter}-${dateSuffix}.csv`);
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		URL.revokeObjectURL(url);

		setSuccessMsg(`Successfully exported ${listToExport.length} refund record(s) to CSV.`);
		setTimeout(() => setSuccessMsg(""), 4000);
	};

	// Revenue & Financial Metrics
	const calculatedRevenue =
		stats?.totalRevenue ||
		orders.reduce((sum, o) => (o.isPaid ? sum + (o.totalAmount || 0) : sum), 0);

	return (
		<div className="min-h-screen bg-[#f8f7f4] py-8 px-4 sm:px-6 lg:px-8">
			<div className="max-w-7xl mx-auto space-y-6">
				{/* Top Command Bar */}
				<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-ink/10 pb-5">
					<div>
						<div className="flex items-center gap-2 mb-1.5">
							<Link
								to="/"
								className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-dark transition-colors"
							>
								<ArrowLeft className="h-3.5 w-3.5" />
								<span>Storefront</span>
							</Link>
							<span className="text-ink/30">•</span>
							<span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 border border-amber-500/30">
								<ShieldCheck className="h-3 w-3" />
								Admin Console
							</span>
						</div>
						<h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
							Avyora Master Administration
						</h1>
						<p className="mt-0.5 text-xs text-ink/60">
							Live database controls, customer orders, botanicals inventory, and access controls.
						</p>
					</div>

					<div className="flex items-center gap-3">
						<button
							type="button"
							onClick={loadDashboardData}
							disabled={loading || actionLoading}
							className="flex items-center gap-1.5 rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-xs hover:bg-ink/5 disabled:opacity-50 cursor-pointer"
						>
							<RefreshCw
								className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
							/>
							<span>Sync Live</span>
						</button>

						<div className="rounded-xl bg-white border border-ink/10 px-3 py-1.5 shadow-xs text-right hidden sm:block">
							<p className="text-[10px] font-semibold text-ink/40 uppercase tracking-wider">
								Session
							</p>
							<p className="text-xs font-bold text-ink truncate max-w-[160px]">
								{user.name || user.email}
							</p>
						</div>
					</div>
				</div>

				{/* Notifications */}
				{error && (
					<div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-xs text-red-700 flex items-center justify-between">
						<div className="flex items-center gap-2">
							<AlertCircle className="h-4 w-4 shrink-0" />
							<span>{error}</span>
						</div>
						<button
							type="button"
							onClick={() => setError("")}
							className="text-red-900 font-bold ml-2"
						>
							✕
						</button>
					</div>
				)}

				{successMsg && (
					<div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800 flex items-center justify-between animate-in fade-in">
						<div className="flex items-center gap-2">
							<CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
							<span className="font-semibold">{successMsg}</span>
						</div>
						<button
							type="button"
							onClick={() => setSuccessMsg("")}
							className="text-emerald-900 font-bold ml-2"
						>
							✕
						</button>
					</div>
				)}

				{/* Navigation Tabs */}
				<div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-ink/10">
					{[
						{ id: "overview", label: "Overview", icon: Sparkles },
						{
							id: "orders",
							label: `Orders (${orders.length})`,
							icon: ShoppingBag,
						},
						{
							id: "support",
							label: `Support (${contactMessages.length})`,
							icon: MessageCircle,
						},
						{
							id: "refunds",
							label: `Refunds (${cancelledOrders.length})`,
							icon: RotateCcw,
							badge:
								cancelledOrders.filter(
									(o) =>
										o.refundStatus === "pending" ||
										(!o.refundStatus && (o.isPaid || o.paymentStatus === "paid"))
								).length > 0
									? `${
											cancelledOrders.filter(
												(o) =>
													o.refundStatus === "pending" ||
													(!o.refundStatus &&
														(o.isPaid || o.paymentStatus === "paid"))
											).length
									  } Action`
									: undefined,
						},
						{
							id: "products",
							label: `Products (${products.length})`,
							icon: Package,
						},
						{
							id: "blogs",
							label: `Blogs (${blogPosts.length})`,
							icon: FileText,
						},
						{
							id: "coupons",
							label: `Coupons (${coupons.length})`,
							icon: Tag,
							badge:
								coupons.filter((c) => c.status === "active").length > 0
									? `${coupons.filter((c) => c.status === "active").length} Live`
									: undefined,
						},
						{ id: "users", label: `Users (${usersList.length})`, icon: Users },
						{
							id: "subscribers",
							label: `Subscribers (${subscribers.length})`,
							icon: Mail,
						},
						{
							id: "automation",
							label: "WhatsApp Hub",
							icon: MessageSquare,
							badge: automationConnection?.hasCredentials ? "Active" : "Ready",
						},
						{ id: "system", label: "System & Keys", icon: Key },
					].map((tab) => {
						const Icon = tab.icon;
						const isActive = activeTab === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								onClick={() => {
									setActiveTab(tab.id);
									if (tab.id === "blogs") loadBlogPosts();
								}}
								className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
									isActive
										? "bg-ink text-white shadow-sm"
										: "bg-white text-ink/70 border border-ink/10 hover:bg-ink/5 hover:text-ink"
								}`}
							>
								<Icon className="h-4 w-4" />
								<span>{tab.label}</span>
								{tab.badge && (
									<span
										className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase ${
											isActive
												? "bg-emerald-500 text-white"
												: "bg-emerald-100 text-emerald-800"
										}`}
									>
										{tab.badge}
									</span>
								)}
							</button>
						);
					})}
				</div>

				{/* TAB 1: OVERVIEW */}
				{activeTab === "overview" && (
					<div className="space-y-6 animate-in fade-in duration-150">
						{/* KPI Stat Cards */}
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
							{/* Revenue */}
							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Total Revenue
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
										<DollarSign className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-ink">
										₹{calculatedRevenue.toLocaleString("en-IN")}
									</span>
									<p className="text-[11px] text-emerald-700 mt-1 font-semibold flex items-center gap-1">
										<CheckCircle className="h-3 w-3" /> Realized Sales
									</p>
								</div>
							</div>

							{/* Orders */}
							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Total Orders
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
										<ShoppingBag className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-ink">
										{stats?.totalOrders ?? orders.length}
									</span>
									<p className="text-[11px] text-ink/50 mt-1">
										{orders.filter((o) => o.paymentMethod === "razorpay").length}{" "}
										Razorpay • {orders.filter((o) => o.paymentMethod === "cod").length}{" "}
										COD
									</p>
								</div>
							</div>

							{/* Products in Catalog */}
							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Botanicals
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
										<Package className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-ink">
										{products.length}
									</span>
									<p className="text-[11px] text-amber-800 mt-1 font-semibold">
										{products.filter((p) => p.stock > 0).length} In Stock
									</p>
								</div>
							</div>

							{/* Enrolled Accounts */}
							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Accounts
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
										<Users className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-ink">
										{usersList.length}
									</span>
									<p className="text-[11px] text-purple-800 mt-1 font-semibold">
										{usersList.filter((u) => u.role === "admin").length} Admins •{" "}
										{usersList.filter((u) => u.role !== "admin").length} Members
									</p>
								</div>
							</div>

							{/* Newsletter Subscribers Card */}
							<div
								onClick={() => setActiveTab("subscribers")}
								className="rounded-2xl bg-white border border-brand/20 p-5 shadow-xs hover:border-brand/50 transition-all cursor-pointer group"
							>
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Newsletter
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-700 group-hover:bg-brand group-hover:text-white transition-colors">
										<Mail className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-ink">
										{subscribers.length}
									</span>
									<p className="text-[11px] text-orange-800 mt-1 font-semibold flex items-center justify-between">
										<span>
											{subscribers.filter((s) => s.status === "active").length} Active
										</span>
										<span className="underline group-hover:text-brand">
											Manage →
										</span>
									</p>
								</div>
							</div>

							{/* WhatsApp Automation Hub Card */}
							<div
								onClick={() => setActiveTab("automation")}
								className="rounded-2xl bg-white border border-emerald-500/20 p-5 shadow-xs hover:border-emerald-500/50 transition-all cursor-pointer group"
							>
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900/60">
										WhatsApp Cloud API
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
										<MessageSquare className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<div className="flex items-center gap-2">
										<span className="text-2xl font-extrabold text-ink">
											{automationConnection?.hasCredentials ? "Active" : "Ready"}
										</span>
										<span
											className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
												automationConnection?.hasCredentials
													? "bg-emerald-100 text-emerald-800"
													: "bg-amber-100 text-amber-800"
											}`}
										>
											{automationConnection?.hasCredentials
												? "Connected"
												: "Dry-Run"}
										</span>
									</div>
									<p className="text-[11px] text-emerald-800 mt-1 font-semibold flex items-center justify-between">
										<span>
											{
												Object.values(automationSettings?.events || {}).filter(
													(e) => e.enabled
												).length
											}
											/5 Triggers Live
										</span>
										<span className="underline group-hover:text-emerald-900">
											Manage →
										</span>
									</p>
								</div>
							</div>
						</div>

						{/* Order Status Distribution Bar */}
						<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
							<h3 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">
								Live Order Status Pipeline
							</h3>
							<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
								{[
									{
										status: "pending",
										label: "Pending",
										bg: "bg-amber-50 text-amber-800 border-amber-200",
									},
									{
										status: "confirmed",
										label: "Confirmed",
										bg: "bg-blue-50 text-blue-800 border-blue-200",
									},
									{
										status: "processing",
										label: "Processing",
										bg: "bg-indigo-50 text-indigo-800 border-indigo-200",
									},
									{
										status: "shipped",
										label: "Shipped",
										bg: "bg-purple-50 text-purple-800 border-purple-200",
									},
									{
										status: "delivered",
										label: "Delivered",
										bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
									},
									{
										status: "cancelled",
										label: "Cancelled",
										bg: "bg-red-50 text-red-800 border-red-200",
									},
								].map((item) => {
									const count = orders.filter(
										(o) => o.orderStatus === item.status
									).length;
									return (
										<div
											key={item.status}
											onClick={() => {
												setOrderFilter(item.status);
												setActiveTab("orders");
											}}
											className={`rounded-xl border p-3 cursor-pointer transition-all hover:scale-102 ${item.bg}`}
										>
											<span className="text-[10px] font-bold uppercase tracking-wider block">
												{item.label}
											</span>
											<span className="text-xl font-extrabold mt-1 block">
												{count}
											</span>
										</div>
									);
								})}
							</div>
						</div>

						{/* Recent Orders Overview */}
						<div className="rounded-2xl bg-white border border-ink/10 overflow-hidden shadow-xs">
							<div className="flex items-center justify-between border-b border-ink/10 px-6 py-4">
								<div>
									<h3 className="text-xs font-bold uppercase tracking-wider text-ink">
										Latest Customer Orders
									</h3>
									<p className="text-[11px] text-ink/50">
										Most recent transactions placed via Razorpay and COD.
									</p>
								</div>
								<button
									type="button"
									onClick={() => setActiveTab("orders")}
									className="text-xs font-bold text-brand hover:underline"
								>
									View All Orders →
								</button>
							</div>

							<div className="overflow-x-auto">
								<table className="w-full text-left text-xs text-ink">
									<thead className="bg-ink/[0.02] border-b border-ink/10 uppercase tracking-wider text-ink/60 font-semibold">
										<tr>
											<th className="px-6 py-3">Order ID</th>
											<th className="px-6 py-3">Customer</th>
											<th className="px-6 py-3">Items</th>
											<th className="px-6 py-3">Total</th>
											<th className="px-6 py-3">Payment</th>
											<th className="px-6 py-3">Status</th>
											<th className="px-6 py-3 text-right">Action</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/5">
										{orders.slice(0, 5).map((o) => (
											<tr key={o._id} className="hover:bg-ink/[0.01]">
												<td className="px-6 py-3.5 font-mono text-[11px] font-bold">
													#{o._id.toString().slice(-6).toUpperCase()}
												</td>
												<td className="px-6 py-3.5">
													<p className="font-semibold">
														{o.customerName ||
															o.shippingAddress?.name ||
															"Valued Customer"}
													</p>
													<p className="text-[11px] text-ink/50">
														{o.contactEmail || o.shippingAddress?.email}
													</p>
												</td>
												<td className="px-6 py-3.5 text-ink/70">
													{o.items?.length || 0} items
												</td>
												<td className="px-6 py-3.5 font-bold text-ink">
													₹{o.totalAmount}
												</td>
												<td className="px-6 py-3.5">
													<span
														className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
															o.isPaid || o.paymentStatus === "paid"
																? "bg-emerald-100 text-emerald-800"
																: "bg-amber-100 text-amber-800"
														}`}
													>
														{o.paymentMethod === "razorpay"
															? "Razorpay"
															: "COD"}{" "}
														• {o.paymentStatus}
													</span>
												</td>
												<td className="px-6 py-3.5">
													<span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-bold uppercase text-ink">
														{o.orderStatus}
													</span>
												</td>
												<td className="px-6 py-3.5 text-right">
													<button
														type="button"
														onClick={() => setInspectOrder(o)}
														className="text-brand hover:underline font-semibold cursor-pointer"
													>
														Inspect
													</button>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{/* TAB 2: ORDERS MANAGEMENT */}
				{activeTab === "orders" && (
					<div className="space-y-4 animate-in fade-in duration-150">
						{/* Search, Filter, Date & Export Controls */}
						<div className="rounded-2xl bg-white border border-ink/10 p-4 shadow-xs space-y-3.5">
							{/* Top Row: Search, Filter Pills & Export CSV */}
							<div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
								<div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center flex-1">
									<div className="relative w-full sm:w-72 md:w-80">
										<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
										<input
											type="text"
											value={orderSearch}
											onChange={(e) => setOrderSearch(e.target.value)}
											placeholder="Search by customer, phone, email, ID..."
											className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-2 pl-10 pr-4 text-xs text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand"
										/>
									</div>

									<div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
										<Filter className="h-3.5 w-3.5 text-ink/40 shrink-0 hidden sm:block" />
										{[
											"all",
											"pending",
											"confirmed",
											"processing",
											"shipped",
											"delivered",
											"cod",
											"razorpay",
										].map((f) => (
											<button
												key={f}
												type="button"
												onClick={() => setOrderFilter(f)}
												className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase transition-colors whitespace-nowrap cursor-pointer ${
													orderFilter === f
														? "bg-ink text-white shadow-xs"
														: "bg-ink/5 text-ink/70 hover:bg-ink/10"
												}`}
											>
												{f}
											</button>
										))}
									</div>
								</div>

								{/* Export CSV Button */}
								<div className="flex items-center gap-2 pt-1 lg:pt-0 shrink-0">
									<button
										type="button"
										onClick={handleExportOrdersCSV}
										disabled={filteredOrders.length === 0}
										className="flex items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand disabled:opacity-40 transition-all cursor-pointer whitespace-nowrap"
										title="Export currently filtered orders to CSV"
									>
										<Download className="h-3.5 w-3.5" />
										<span>Export CSV ({filteredOrders.length})</span>
									</button>
								</div>
							</div>

							{/* Bottom Row: Date Filters & Summary Metrics */}
							<div className="pt-3 border-t border-ink/5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
								<div className="flex flex-wrap items-center gap-2">
									<div className="flex items-center gap-1.5 text-ink/60 font-semibold text-[11px] uppercase tracking-wider mr-1">
										<Calendar className="h-3.5 w-3.5 text-brand" />
										<span>Date:</span>
									</div>

									{/* Date Presets */}
									<div className="flex items-center gap-1 overflow-x-auto">
										{[
											{ id: "all", label: "All Time" },
											{ id: "today", label: "Today" },
											{ id: "yesterday", label: "Yesterday" },
											{ id: "7days", label: "Last 7 Days" },
											{ id: "30days", label: "Last 30 Days" },
											{ id: "this_month", label: "This Month" },
										].map((preset) => (
											<button
												key={preset.id}
												type="button"
												onClick={() => handleDatePresetChange(preset.id)}
												className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
													orderDatePreset === preset.id
														? "bg-brand text-white font-bold"
														: "bg-ink/5 text-ink/70 hover:bg-ink/10"
												}`}
											>
												{preset.label}
											</button>
										))}
									</div>

									{/* Custom Date Pickers */}
									<div className="flex items-center gap-1.5 ml-0 sm:ml-2">
										<div className="flex items-center gap-1">
											<span className="text-[10px] text-ink/50 uppercase font-semibold">From</span>
											<input
												type="date"
												value={orderStartDate}
												onChange={(e) => {
													setOrderStartDate(e.target.value);
													setOrderDatePreset("custom");
												}}
												className="rounded-lg border border-ink/20 bg-ink/[0.02] px-2 py-1 text-[11px] text-ink focus:outline-none focus:border-brand cursor-pointer"
											/>
										</div>
										<div className="flex items-center gap-1">
											<span className="text-[10px] text-ink/50 uppercase font-semibold">To</span>
											<input
												type="date"
												value={orderEndDate}
												onChange={(e) => {
													setOrderEndDate(e.target.value);
													setOrderDatePreset("custom");
												}}
												className="rounded-lg border border-ink/20 bg-ink/[0.02] px-2 py-1 text-[11px] text-ink focus:outline-none focus:border-brand cursor-pointer"
											/>
										</div>

										{(orderStartDate || orderEndDate || orderDatePreset !== "all") && (
											<button
												type="button"
												onClick={handleResetDateFilter}
												className="text-[11px] font-semibold text-brand hover:underline cursor-pointer ml-1"
											>
												Reset
											</button>
										)}
									</div>
								</div>

								{/* Order Count & Realized Total Metric */}
								<div className="text-[11px] text-ink/60 font-medium flex items-center gap-2">
									<span>
										Showing <strong className="text-ink">{filteredOrders.length}</strong> of{" "}
										<strong>{orders.length}</strong> orders
									</span>
									<span className="text-ink/30">•</span>
									<span>
										Filtered Total:{" "}
										<strong className="text-brand font-bold">
											₹{filteredOrders
												.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
												.toLocaleString("en-IN")}
										</strong>
									</span>
								</div>
							</div>
						</div>

						{/* Orders Table */}
						<div className="rounded-3xl border border-ink/10 bg-white overflow-hidden shadow-xs">
							<div className="overflow-x-auto">
								<table className="w-full text-left text-xs text-ink">
									<thead className="bg-ink/[0.02] border-b border-ink/10 uppercase tracking-wider text-ink/60 font-semibold">
										<tr>
											<th className="px-6 py-4">Order ID & Date</th>
											<th className="px-6 py-4">Customer Details</th>
											<th className="px-6 py-4">Items / Total</th>
											<th className="px-6 py-4">Payment</th>
											<th className="px-6 py-4">Live Status Control</th>
											<th className="px-6 py-4 text-right">Actions</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/5">
										{filteredOrders.length === 0 ? (
											<tr>
												<td
													colSpan="6"
													className="px-6 py-12 text-center text-ink/50"
												>
													No orders match your filter criteria.
												</td>
											</tr>
										) : (
											filteredOrders.map((o) => (
												<tr key={o._id} className="hover:bg-ink/[0.01]">
													<td className="px-6 py-4">
														<span className="font-mono font-bold text-ink">
															#{o._id.toString().slice(-8).toUpperCase()}
														</span>
														<p className="text-[10px] text-ink/50 mt-0.5">
															{new Date(o.createdAt).toLocaleString()}
														</p>
													</td>

													<td className="px-6 py-4">
														<p className="font-bold text-ink">
															{o.customerName ||
																o.shippingAddress?.name ||
																"Customer"}
														</p>
														<div className="flex items-center gap-1.5 mt-0.5">
															<span className="text-[11px] text-ink/70 font-mono">
																{o.contactPhone || o.shippingAddress?.phone || "No phone"}
															</span>
															{(o.contactPhone || o.shippingAddress?.phone) && (
																<a
																	href={getWhatsAppChatUrl(
																		o.contactPhone || o.shippingAddress?.phone,
																		o
																	)}
																	target="_blank"
																	rel="noopener noreferrer"
																	className="text-emerald-600 hover:text-emerald-800 transition-colors"
																	title="Open WhatsApp Chat"
																>
																	<MessageCircle className="h-3.5 w-3.5" />
																</a>
															)}
														</div>
														<p className="text-[11px] text-ink/40 truncate max-w-[200px]">
															{o.contactEmail || o.shippingAddress?.email}
														</p>
													</td>

													<td className="px-6 py-4">
														<p className="font-bold text-ink">
															₹{o.totalAmount}
														</p>
														<p className="text-[11px] text-ink/50">
															{o.items?.length || 0} remedies
														</p>
													</td>

													<td className="px-6 py-4">
														<div className="space-y-1">
															<span
																className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
																	o.paymentMethod === "razorpay"
																		? "bg-blue-50 text-blue-700 border border-blue-200"
																		: "bg-amber-50 text-amber-800 border border-amber-200"
																}`}
															>
																{o.paymentMethod === "razorpay" ? (
																	<CreditCard className="h-3 w-3" />
																) : (
																	<Banknote className="h-3 w-3" />
																)}
																{o.paymentMethod.toUpperCase()}
															</span>

															<div className="flex items-center gap-2">
																<span
																	className={`text-[10px] font-semibold uppercase ${
																		o.isPaid || o.paymentStatus === "paid"
																			? "text-emerald-700 font-bold"
																			: "text-amber-700"
																	}`}
																>
																	● {o.paymentStatus}
																</span>
																{!o.isPaid &&
																	o.paymentStatus !== "paid" && (
																		<button
																			type="button"
																			onClick={() => handleMarkOrderPaid(o._id)}
																			className="text-[10px] text-brand hover:underline font-bold"
																			title="Mark Paid"
																		>
																			[Mark Paid]
																		</button>
																	)}
															</div>
														</div>
													</td>

													<td className="px-6 py-4">
														<select
															value={o.orderStatus}
															onChange={(e) =>
																handleUpdateOrderStatus(o._id, e.target.value)
															}
															className="rounded-lg border border-ink/20 bg-white px-2.5 py-1 text-xs font-semibold text-ink cursor-pointer focus:outline-none focus:border-brand"
														>
															<option value="pending">Pending</option>
															<option value="confirmed">Confirmed</option>
															<option value="processing">Processing</option>
															<option value="shipped">Shipped</option>
															<option value="delivered">Delivered</option>
															<option value="cancelled">Cancelled</option>
														</select>
													</td>

													<td className="px-6 py-4 text-right">
														<div className="flex items-center justify-end gap-1.5">
															{(o.contactPhone || o.shippingAddress?.phone) && (
																<a
																	href={getWhatsAppChatUrl(
																		o.contactPhone || o.shippingAddress?.phone,
																		o
																	)}
																	target="_blank"
																	rel="noopener noreferrer"
																	className="p-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors inline-flex items-center"
																	title="Chat with customer on WhatsApp"
																>
																	<MessageCircle className="h-4 w-4 text-emerald-600" />
																</a>
															)}
															<button
																type="button"
																onClick={() => setInspectOrder(o)}
																className="p-1.5 rounded-lg border border-ink/10 hover:bg-brand/10 hover:text-brand-dark transition-colors cursor-pointer"
																title="Inspect Order Details"
															>
																<Eye className="h-4 w-4" />
															</button>
															<button
																type="button"
																onClick={() => handleDeleteOrder(o._id)}
																className="p-1.5 rounded-lg border border-ink/10 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
																title="Delete Order"
															>
																<Trash2 className="h-4 w-4" />
															</button>
														</div>
													</td>
												</tr>
											))
										)}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{/* TAB: REFUNDS & CANCELLATIONS MANAGEMENT */}
				{activeTab === "refunds" && (
					<div className="space-y-6 animate-in fade-in duration-150">
						{/* KPI Summary Cards */}
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Total Cancellations
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
										<RotateCcw className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-ink">
										{cancelledOrders.length}
									</span>
									<p className="text-[11px] text-ink/50 mt-1">
										{cancelledOrders.filter((o) => o.isPaid || o.paymentStatus === "paid").length} Prepaid • {cancelledOrders.filter((o) => !o.isPaid && o.paymentStatus !== "paid").length} COD
									</p>
								</div>
							</div>

							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Pending Action
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
										<Clock className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-amber-700">
										{cancelledOrders.filter((o) => o.refundStatus === "pending" || (!o.refundStatus && (o.isPaid || o.paymentStatus === "paid"))).length}
									</span>
									<p className="text-[11px] text-amber-800 font-semibold mt-1">
										Awaiting Admin Confirmation
									</p>
								</div>
							</div>

							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Refunds Settled
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
										<CheckCircle2 className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-emerald-700">
										{cancelledOrders.filter((o) => o.refundStatus === "processed" || o.refundStatus === "manual").length}
									</span>
									<p className="text-[11px] text-emerald-800 font-semibold mt-1">
										{cancelledOrders.filter((o) => o.refundStatus === "processed").length} Razorpay • {cancelledOrders.filter((o) => o.refundStatus === "manual").length} Manual
									</p>
								</div>
							</div>

							<div className="rounded-2xl bg-white border border-ink/10 p-5 shadow-xs">
								<div className="flex items-center justify-between">
									<span className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
										Total Refunded
									</span>
									<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
										<DollarSign className="h-5 w-5" />
									</div>
								</div>
								<div className="mt-3">
									<span className="text-3xl font-extrabold text-ink">
										₹{cancelledOrders
											.filter((o) => o.refundStatus === "processed" || o.refundStatus === "manual")
											.reduce((sum, o) => sum + (o.refundAmount || o.totalAmount || 0), 0)
											.toLocaleString("en-IN")}
									</span>
									<p className="text-[11px] text-ink/50 mt-1">Returned to Customers</p>
								</div>
							</div>
						</div>

						{/* Search, Filter & Date Controls */}
						<div className="rounded-2xl bg-white border border-ink/10 p-4 shadow-xs space-y-3.5">
							<div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
								<div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center flex-1">
									<div className="relative w-full sm:w-72 md:w-80">
										<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
										<input
											type="text"
											value={refundSearch}
											onChange={(e) => setRefundSearch(e.target.value)}
											placeholder="Search order, customer, phone, refund ID..."
											className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-2 pl-10 pr-4 text-xs text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand"
										/>
									</div>

									<div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
										<Filter className="h-3.5 w-3.5 text-ink/40 shrink-0 hidden sm:block" />
										{[
											{ id: "all", label: "All Cancelled" },
											{ id: "pending", label: "Pending Refund" },
											{ id: "processed", label: "Razorpay Settled" },
											{ id: "manual", label: "Manual Settled" },
											{ id: "failed", label: "Failed Gateway" },
											{ id: "not_applicable", label: "COD Unpaid" },
										].map((f) => (
											<button
												key={f.id}
												type="button"
												onClick={() => setRefundFilter(f.id)}
												className={`rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase transition-colors whitespace-nowrap cursor-pointer ${
													refundFilter === f.id
														? "bg-ink text-white shadow-xs"
														: "bg-ink/5 text-ink/70 hover:bg-ink/10"
												}`}
											>
												{f.label}
											</button>
										))}
									</div>
								</div>

								{/* Export Refunds CSV Button */}
								<div className="flex items-center gap-2 pt-1 lg:pt-0 shrink-0">
									<button
										type="button"
										onClick={handleExportRefundsCSV}
										disabled={filteredRefunds.length === 0}
										className="flex items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand disabled:opacity-40 transition-all cursor-pointer whitespace-nowrap"
										title="Export currently filtered refunds to CSV"
									>
										<Download className="h-3.5 w-3.5" />
										<span>Export CSV ({filteredRefunds.length})</span>
									</button>
								</div>
							</div>

							{/* Bottom Row: Date Presets & Pickers */}
							<div className="pt-3 border-t border-ink/5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
								<div className="flex flex-wrap items-center gap-2">
									<div className="flex items-center gap-1.5 text-ink/60 font-semibold text-[11px] uppercase tracking-wider mr-1">
										<Calendar className="h-3.5 w-3.5 text-brand" />
										<span>Cancellation Date:</span>
									</div>

									<div className="flex items-center gap-1 overflow-x-auto">
										{[
											{ id: "all", label: "All Time" },
											{ id: "today", label: "Today" },
											{ id: "yesterday", label: "Yesterday" },
											{ id: "7days", label: "Last 7 Days" },
											{ id: "30days", label: "Last 30 Days" },
											{ id: "this_month", label: "This Month" },
										].map((preset) => (
											<button
												key={preset.id}
												type="button"
												onClick={() => handleDatePresetChangeRefunds(preset.id)}
												className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
													refundDatePreset === preset.id
														? "bg-brand text-white font-bold"
														: "bg-ink/5 text-ink/70 hover:bg-ink/10"
												}`}
											>
												{preset.label}
											</button>
										))}
									</div>

									<div className="flex items-center gap-1.5 ml-0 sm:ml-2">
										<div className="flex items-center gap-1">
											<span className="text-[10px] text-ink/50 uppercase font-semibold">From</span>
											<input
												type="date"
												value={refundStartDate}
												onChange={(e) => {
													setRefundStartDate(e.target.value);
													setRefundDatePreset("custom");
												}}
												className="rounded-lg border border-ink/20 bg-ink/[0.02] px-2 py-1 text-[11px] text-ink focus:outline-none focus:border-brand cursor-pointer"
											/>
										</div>
										<div className="flex items-center gap-1">
											<span className="text-[10px] text-ink/50 uppercase font-semibold">To</span>
											<input
												type="date"
												value={refundEndDate}
												onChange={(e) => {
													setRefundEndDate(e.target.value);
													setRefundDatePreset("custom");
												}}
												className="rounded-lg border border-ink/20 bg-ink/[0.02] px-2 py-1 text-[11px] text-ink focus:outline-none focus:border-brand cursor-pointer"
											/>
										</div>

										{(refundStartDate || refundEndDate || refundDatePreset !== "all") && (
											<button
												type="button"
												onClick={handleResetDateFilterRefunds}
												className="text-[11px] font-semibold text-brand hover:underline cursor-pointer ml-1"
											>
												Reset
											</button>
										)}
									</div>
								</div>

								<div className="text-[11px] text-ink/60 font-medium flex items-center gap-2">
									<span>
										Showing <strong className="text-ink">{filteredRefunds.length}</strong> of{" "}
										<strong>{cancelledOrders.length}</strong> cancelled orders
									</span>
									<span className="text-ink/30">•</span>
									<span>
										Eligible Payout:{" "}
										<strong className="text-rose-600 font-bold">
											₹{filteredRefunds
												.filter((o) => o.isPaid || o.paymentStatus === "paid")
												.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
												.toLocaleString("en-IN")}
										</strong>
									</span>
								</div>
							</div>
						</div>

						{/* Refunds Table */}
						<div className="rounded-3xl border border-ink/10 bg-white overflow-hidden shadow-xs">
							<div className="overflow-x-auto">
								<table className="w-full text-left text-xs text-ink">
									<thead className="bg-ink/[0.02] border-b border-ink/10 uppercase tracking-wider text-ink/60 font-semibold">
										<tr>
											<th className="px-6 py-4">Order ID & Date</th>
											<th className="px-6 py-4">Customer Details</th>
											<th className="px-6 py-4">Paid Amount / Gateway</th>
											<th className="px-6 py-4">Refund Status</th>
											<th className="px-6 py-4 text-right">Process Refund</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/5">
										{filteredRefunds.length === 0 ? (
											<tr>
												<td colSpan="5" className="px-6 py-12 text-center text-ink/50">
													No cancelled orders match your refund criteria.
												</td>
											</tr>
										) : (
											filteredRefunds.map((o) => {
												const isPaid = o.isPaid || o.paymentStatus === "paid";
												const isRefundEligible =
													isPaid &&
													o.refundStatus !== "processed" &&
													o.refundStatus !== "manual";

												return (
													<tr key={o._id} className="hover:bg-ink/[0.01]">
														<td className="px-6 py-4">
															<span className="font-mono font-bold text-ink">
																#{o._id.toString().slice(-8).toUpperCase()}
															</span>
															<p className="text-[10px] text-ink/50 mt-0.5">
																Cancelled:{" "}
																{o.cancelledAt
																	? new Date(o.cancelledAt).toLocaleString()
																	: new Date(o.updatedAt || o.createdAt).toLocaleString()}
															</p>
															{o.cancelledBy && (
																<span className="inline-block mt-0.5 rounded px-1.5 py-0.2 text-[9px] font-semibold uppercase bg-ink/5 text-ink/60">
																	By {o.cancelledBy}
																</span>
															)}
														</td>

														<td className="px-6 py-4">
															<p className="font-bold text-ink">
																{o.customerName ||
																	o.shippingAddress?.name ||
																	"Customer"}
															</p>
															<div className="flex items-center gap-1.5 mt-0.5">
																<span className="text-[11px] text-ink/70 font-mono">
																	{o.contactPhone || o.shippingAddress?.phone || "No phone"}
																</span>
																{(o.contactPhone || o.shippingAddress?.phone) && (
																	<a
																		href={getWhatsAppChatUrl(
																			o.contactPhone || o.shippingAddress?.phone,
																			o
																		)}
																		target="_blank"
																		rel="noopener noreferrer"
																		className="text-emerald-600 hover:text-emerald-800 transition-colors"
																		title="Open WhatsApp Chat"
																	>
																		<MessageCircle className="h-3.5 w-3.5" />
																	</a>
																)}
															</div>
															<p className="text-[11px] text-ink/40 truncate max-w-[180px]">
																{o.contactEmail || o.shippingAddress?.email}
															</p>
														</td>

														<td className="px-6 py-4">
															<p className="font-extrabold text-ink text-sm">
																₹{o.totalAmount}
															</p>
															<div className="mt-1 flex items-center gap-1.5 flex-wrap">
																<span
																	className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
																		o.paymentMethod === "razorpay"
																			? "bg-blue-50 text-blue-700 border border-blue-200"
																			: "bg-amber-50 text-amber-800 border border-amber-200"
																	}`}
																>
																	{o.paymentMethod === "razorpay" ? (
																		<CreditCard className="h-3 w-3" />
																	) : (
																		<Banknote className="h-3 w-3" />
																	)}
																	{o.paymentMethod ? o.paymentMethod.toUpperCase() : "COD"}
																</span>
																<span
																	className={`text-[10px] font-bold uppercase ${
																		isPaid ? "text-emerald-700" : "text-amber-700"
																	}`}
																>
																	● {isPaid ? "Paid" : "Unpaid"}
																</span>
															</div>
															{o.razorpayPaymentId && (
																<p className="text-[10px] text-ink/50 font-mono mt-1 truncate max-w-[160px]" title={o.razorpayPaymentId}>
																	PayID: {o.razorpayPaymentId}
																</p>
															)}
														</td>

														<td className="px-6 py-4">
															{o.refundStatus === "processed" ? (
																<div className="space-y-1">
																	<span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[11px] font-bold">
																		<CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
																		<span>Refunded (Razorpay)</span>
																	</span>
																	{o.refundId && (
																		<p className="text-[10px] text-ink/60 font-mono">
																			ID: {o.refundId}
																		</p>
																	)}
																	{o.refundedAt && (
																		<p className="text-[10px] text-ink/40">
																			{new Date(o.refundedAt).toLocaleString()}
																		</p>
																	)}
																</div>
															) : o.refundStatus === "manual" ? (
																<div className="space-y-1">
																	<span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold">
																		<Check className="h-3.5 w-3.5 text-emerald-600" />
																		<span>Settled Manually</span>
																	</span>
																	{o.refundNotes && (
																		<p className="text-[10px] text-ink/60 italic max-w-[180px] truncate" title={o.refundNotes}>
																			"{o.refundNotes}"
																		</p>
																	)}
																</div>
															) : o.refundStatus === "failed" ? (
																<div className="space-y-1">
																	<span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-800 px-2.5 py-0.5 text-[11px] font-bold">
																		<AlertCircle className="h-3.5 w-3.5 text-red-600" />
																		<span>Gateway Failed</span>
																	</span>
																	{o.refundError && (
																		<p className="text-[10px] text-red-700 max-w-[180px] truncate" title={o.refundError}>
																			{o.refundError}
																		</p>
																	)}
																</div>
															) : isPaid ? (
																<div className="space-y-1">
																	<span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[11px] font-bold animate-pulse">
																		<Clock className="h-3.5 w-3.5 text-amber-600" />
																		<span>Awaiting Refund Action</span>
																	</span>
																	<p className="text-[10px] text-amber-900 font-semibold">
																		Eligible: ₹{o.totalAmount}
																	</p>
																</div>
															) : (
																<span className="inline-flex items-center gap-1 rounded-full bg-ink/5 text-ink/50 px-2.5 py-0.5 text-[10px] font-bold uppercase">
																	COD (No Payout Needed)
																</span>
															)}
														</td>

														<td className="px-6 py-4 text-right">
															<div className="flex items-center justify-end gap-2 flex-wrap">
																{isRefundEligible ? (
																	<>
																		{o.razorpayPaymentId ? (
																			<button
																				type="button"
																				onClick={() => handleTriggerRazorpayRefund(o)}
																				disabled={actionLoading}
																				className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand disabled:opacity-50 cursor-pointer transition-all"
																				title="Trigger Razorpay refund (will ask for confirmation)"
																			>
																				<RotateCcw className="h-3.5 w-3.5 text-amber-400" />
																				<span>Trigger Refund</span>
																			</button>
																		) : null}
																		<button
																			type="button"
																			onClick={() =>
																				setManualRefundModal({
																					isOpen: true,
																					order: o,
																					notes: "",
																				})
																			}
																			disabled={actionLoading}
																			className="inline-flex items-center gap-1.5 rounded-xl border border-ink/20 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-ink/5 disabled:opacity-50 cursor-pointer transition-all"
																			title="Mark as refunded via UPI, NEFT or Bank transfer"
																		>
																			<span>Manual</span>
																		</button>
																	</>
																) : (
																	<span className="text-[11px] text-ink/40 font-medium">
																		{o.refundStatus === "processed"
																			? "Completed"
																			: o.refundStatus === "manual"
																			? "Settled"
																			: "No action"}
																	</span>
																)}
																<button
																	type="button"
																	onClick={() => setInspectOrder(o)}
																	className="p-1.5 rounded-lg border border-ink/10 hover:bg-brand/10 hover:text-brand-dark transition-colors cursor-pointer"
																	title="Inspect Full Order"
																>
																	<Eye className="h-4 w-4" />
																</button>
															</div>
														</td>
													</tr>
												);
											})
										)}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{/* TAB 3: PRODUCTS MANAGEMENT */}
				{activeTab === "products" && (
					<div className="space-y-4 animate-in fade-in duration-150">
						<div className="rounded-2xl bg-white border border-ink/10 p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
							<div className="relative w-full sm:w-80">
								<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
								<input
									type="text"
									value={productSearch}
									onChange={(e) => setProductSearch(e.target.value)}
									placeholder="Search botanicals by title, slug..."
									className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-2 pl-10 pr-4 text-xs text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand"
								/>
							</div>

							<button
								type="button"
								onClick={handleOpenCreateProduct}
								className="w-full sm:w-auto flex items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand-dark cursor-pointer transition-all"
							>
								<Plus className="h-4 w-4" />
								<span>Add New Botanical</span>
							</button>
						</div>

						{/* Products Table */}
						<div className="rounded-3xl border border-ink/10 bg-white overflow-hidden shadow-xs">
							<div className="overflow-x-auto">
								<table className="w-full text-left text-xs text-ink">
									<thead className="bg-ink/[0.02] border-b border-ink/10 uppercase tracking-wider text-ink/60 font-semibold">
										<tr>
											<th className="px-6 py-4">Remedy Formulation</th>
											<th className="px-6 py-4">Category</th>
											<th className="px-6 py-4">Pricing</th>
											<th className="px-6 py-4">Stock Inventory</th>
											<th className="px-6 py-4">Rating</th>
											<th className="px-6 py-4 text-right">Actions</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/5">
										{filteredProducts.map((p) => (
											<tr key={p._id} className="hover:bg-ink/[0.01]">
												<td className="px-6 py-4 flex items-center gap-3">
													<div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-ink/5 border border-ink/10">
														<img
															src={
																(p.imageUrl || p.images?.[0]?.url)?.startsWith("http") ||
																(p.imageUrl || p.images?.[0]?.url)?.startsWith("/")
																	? p.imageUrl || p.images?.[0]?.url
																	: `/${p.imageUrl || p.images?.[0]?.url || "4.jpg"}`
															}
															alt={p.title || p.name}
															className="h-full w-full object-cover"
														/>
													</div>
													<div className="min-w-0">
														<p className="font-bold text-ink truncate">
															{p.title || p.name}
														</p>
														<p className="text-[10px] text-ink/50 font-mono">
															slug: {p.slug}
														</p>
													</div>
												</td>

												<td className="px-6 py-4">
													<span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand-dark">
														{p.categoryName || "Ayurveda"}
													</span>
												</td>

												<td className="px-6 py-4">
													<p className="font-bold text-ink">₹{p.price}</p>
													{p.originalPrice && (
														<p className="text-[10px] text-ink/40 line-through">
															₹{p.originalPrice}
														</p>
													)}
												</td>

												<td className="px-6 py-4">
													<span
														className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
															p.stock > 10
																? "bg-emerald-50 text-emerald-800"
																: p.stock > 0
																	? "bg-amber-50 text-amber-800"
																	: "bg-red-50 text-red-800"
														}`}
													>
														{p.stock} units
													</span>
												</td>

												<td className="px-6 py-4 text-ink/70">
													★ {p.ratingAverage || 4.9} (
													{p.ratingCount || p.reviewsCount || 100})
												</td>

												<td className="px-6 py-4 text-right">
													<div className="flex items-center justify-end gap-2">
														<Link
															to={`/product/${p.slug}`}
															target="_blank"
															className="p-1.5 rounded-lg border border-ink/10 hover:bg-ink/5 text-ink"
															title="View in Storefront"
														>
															<ExternalLink className="h-4 w-4" />
														</Link>
														<button
															type="button"
															onClick={() => handleOpenEditProduct(p)}
															className="p-1.5 rounded-lg border border-ink/10 text-brand hover:bg-brand/10 cursor-pointer"
															title="Edit Product"
														>
															<Edit3 className="h-4 w-4" />
														</button>
														<button
															type="button"
															onClick={() => handleDeleteProduct(p._id)}
															className="p-1.5 rounded-lg border border-ink/10 text-red-600 hover:bg-red-50 cursor-pointer"
															title="Delete Product"
														>
															<Trash2 className="h-4 w-4" />
														</button>
													</div>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{/* TAB 4: USERS MANAGEMENT */}
				{activeTab === "users" && (
					<div className="space-y-4 animate-in fade-in duration-150">
						<div className="rounded-2xl bg-white border border-ink/10 p-4 shadow-xs flex items-center justify-between">
							<div className="relative w-full sm:w-80">
								<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
								<input
									type="text"
									value={userSearch}
									onChange={(e) => setUserSearch(e.target.value)}
									placeholder="Search registered members..."
									className="w-full rounded-xl border border-ink/20 bg-ink/[0.02] py-2 pl-10 pr-4 text-xs text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand"
								/>
							</div>
							<span className="text-xs font-semibold text-ink/50">
								Total: {filteredUsers.length} accounts
							</span>
						</div>

						{/* Users Table */}
						<div className="rounded-3xl border border-ink/10 bg-white overflow-hidden shadow-xs">
							<div className="overflow-x-auto">
								<table className="w-full text-left text-xs text-ink">
									<thead className="bg-ink/[0.02] border-b border-ink/10 uppercase tracking-wider text-ink/60 font-semibold">
										<tr>
											<th className="px-6 py-4">User</th>
											<th className="px-6 py-4">Email</th>
											<th className="px-6 py-4">Phone</th>
											<th className="px-6 py-4">Current Role</th>
											<th className="px-6 py-4">Registered Date</th>
											<th className="px-6 py-4 text-right">Role Action</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/5">
										{filteredUsers.map((u) => {
											const displayName =
												[u.firstName, u.lastName].filter(Boolean).join(" ") ||
												u.firstName ||
												"Member";
											return (
												<tr key={u._id} className="hover:bg-ink/[0.01]">
													<td className="px-6 py-4 font-semibold text-ink flex items-center gap-2.5">
														<div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-brand-dark font-bold text-xs">
															{displayName.charAt(0).toUpperCase()}
														</div>
														<span>{displayName}</span>
													</td>
													<td className="px-6 py-4 font-mono text-[11px] text-ink/70">
														{u.email}
													</td>
													<td className="px-6 py-4 text-ink/60">
														{u.phone || "—"}
													</td>
													<td className="px-6 py-4">
														{u.role === "admin" ? (
															<span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 border border-amber-500/30">
																<ShieldCheck className="h-3 w-3" />
																Admin
															</span>
														) : (
															<span className="inline-flex items-center rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-medium text-ink/70">
																Member
															</span>
														)}
													</td>
													<td className="px-6 py-4 text-ink/40 text-[11px]">
														{u.createdAt
															? new Date(u.createdAt).toLocaleDateString()
															: "—"}
													</td>
													<td className="px-6 py-4 text-right">
														<div className="flex items-center justify-end gap-2">
															<button
																type="button"
																onClick={() => handleToggleUserRole(u)}
																className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer ${
																	u.role === "admin"
																		? "bg-amber-100 text-amber-900 hover:bg-amber-200"
																		: "bg-ink/5 text-ink hover:bg-brand/10 hover:text-brand-dark"
																}`}
															>
																{u.role === "admin"
																	? "Demote to User"
																	: "Promote to Admin"}
															</button>
															<button
																type="button"
																onClick={() => handleDeleteUser(u._id)}
																className="p-1 rounded-lg text-red-500 hover:bg-red-50"
																title="Delete Account"
															>
																<Trash2 className="h-3.5 w-3.5" />
															</button>
														</div>
													</td>
												</tr>
											);
										})}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{/* TAB: BLOG MANAGEMENT */}
				{activeTab === "blogs" && (
					<div className="space-y-4 animate-in fade-in duration-150">
						<div className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
							<div>
								<h2 className="text-lg font-bold text-ink">Blog Posts</h2>
								<p className="mt-1 text-xs text-ink/55">
									Create, edit, publish, and manage stories shown on the public blog.
								</p>
							</div>
							<div className="flex gap-2">
								<button
									type="button"
									onClick={loadBlogPosts}
									disabled={blogPostsLoading}
									className="rounded-xl border border-ink/10 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-ink/5 disabled:opacity-50"
								>
									Refresh
								</button>
								<button
									type="button"
									onClick={() => openBlogModal()}
									className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-bold text-white hover:bg-brand"
								>
									<Plus className="h-4 w-4" />
									New post
								</button>
							</div>
						</div>

						<div className="relative">
							<Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
							<input
								type="search"
								value={blogSearch}
								onChange={(event) => setBlogSearch(event.target.value)}
								placeholder="Search blog posts..."
								className="w-full rounded-xl border border-ink/15 py-2.5 pl-10 pr-4 text-xs text-ink focus:border-brand focus:outline-none"
							/>
						</div>

						{blogPostsLoading ? (
							<div className="rounded-2xl border border-ink/10 bg-white py-12 text-center text-sm text-ink/50">
								Loading blog posts...
							</div>
						) : (
							<div className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
								<div className="divide-y divide-ink/5">
									{blogPosts
										.filter((post) =>
											`${post.title} ${post.slug}`
												.toLowerCase()
												.includes(blogSearch.toLowerCase())
										)
										.map((post) => (
											<div
												key={post._id}
												className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
											>
												<div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-ink/5">
													{post.featuredImage && (
														<img
															src={post.featuredImage}
															alt=""
															className="h-full w-full object-cover"
														/>
													)}
												</div>
												<div className="min-w-0 flex-1">
													<p className="truncate text-sm font-bold text-ink">{post.title}</p>
													<p className="mt-0.5 truncate text-xs text-ink/45">/{post.slug}</p>
													<p className="mt-1 text-[10px] text-ink/45">
														Updated {post.updatedAt ? new Date(post.updatedAt).toLocaleDateString("en-IN") : "—"}
													</p>
												</div>
												<span
													className={`w-fit rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
														post.status === "published"
															? "bg-emerald-100 text-emerald-800"
															: "bg-amber-50 text-amber-800"
													}`}
												>
													{post.status}
												</span>
												<div className="flex items-center gap-2 sm:ml-2">
													<button
														type="button"
														onClick={() => openBlogModal(post)}
														className="rounded-lg border border-ink/10 px-3 py-2 text-xs font-semibold text-ink hover:bg-ink/5"
													>
														Edit
													</button>
													<button
														type="button"
														onClick={() => handleDeleteBlog(post)}
														disabled={actionLoading}
														className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
														title="Delete blog post"
													>
														<Trash2 className="h-4 w-4" />
													</button>
												</div>
											</div>
										))}
									{blogPosts.filter((post) =>
										`${post.title} ${post.slug}`
											.toLowerCase()
											.includes(blogSearch.toLowerCase())
									).length === 0 && (
										<p className="px-5 py-12 text-center text-sm text-ink/45">
											{blogPosts.length ? "No posts match your search." : "No blog posts yet. Create your first post."}
										</p>
									)}
								</div>
							</div>
						)}
					</div>
				)}

				{/* TAB: SUPPORT MESSAGES */}
				{activeTab === "support" && (
					<div className="space-y-4 animate-in fade-in duration-150">
						<div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs">
							<div className="flex items-center justify-between gap-3">
								<div>
									<h2 className="text-lg font-bold text-ink">Support Messages</h2>
									<p className="mt-1 text-xs text-ink/55">
										Messages submitted through the website support form.
									</p>
								</div>
								<button
									type="button"
									onClick={loadContactMessages}
									disabled={contactMessagesLoading}
									className="rounded-xl border border-ink/10 px-3 py-2 text-xs font-semibold text-ink hover:bg-ink/5 disabled:opacity-50"
								>
									{contactMessagesLoading ? "Refreshing..." : "Refresh"}
								</button>
							</div>
						</div>
						{contactMessagesLoading ? (
							<div className="rounded-2xl border border-ink/10 bg-white py-12 text-center text-sm text-ink/50">
								Loading support messages...
							</div>
						) : contactMessages.length === 0 ? (
							<div className="rounded-2xl border border-ink/10 bg-white py-12 text-center text-sm text-ink/50">
								<MessageCircle className="mx-auto mb-2 h-8 w-8 text-ink/20" />
								No support messages yet.
							</div>
						) : (
							<div className="space-y-3">
								{contactMessages.map((message) => (
									<article
										key={message._id}
										className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs"
									>
										<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
											<div className="min-w-0">
												<h3 className="font-bold text-ink">{message.name}</h3>
												<a
													href={`mailto:${message.email}`}
													className="text-xs text-brand hover:underline"
												>
													{message.email}
												</a>
												<div className="mt-2 flex flex-wrap gap-2 text-[10px]">
													<span className="rounded-full bg-ink/5 px-2.5 py-1 font-semibold text-ink/70">
														{message.topic || message.subject}
													</span>
													{message.orderNumber && (
														<span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-800">
															Order: {message.orderNumber}
														</span>
													)}
													<span className="py-1 text-ink/45">
														{message.createdAt
															? new Date(message.createdAt).toLocaleString("en-IN")
															: ""}
													</span>
												</div>
											</div>
											<button
												type="button"
												onClick={() => handleDeleteContactMessage(message)}
												disabled={actionLoading}
												className="self-end rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50 sm:self-start"
												title="Delete support message"
											>
												<Trash2 className="h-4 w-4" />
											</button>
										</div>
										<p className="mt-4 whitespace-pre-wrap border-t border-ink/5 pt-4 text-sm leading-relaxed text-ink/80">
											{message.message}
										</p>
									</article>
								))}
							</div>
						)}
					</div>
				)}

				{/* TAB: NEWSLETTER SUBSCRIBERS */}
				{activeTab === "subscribers" && (
					<div className="space-y-6 animate-in fade-in duration-150">
						{/* Top Header Card */}
						<div className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 shadow-xs">
							<div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-ink/10 pb-6">
								<div>
									<div className="flex items-center gap-2">
										<div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand/10 text-brand">
											<Mail className="h-4 w-4" />
										</div>
										<h2 className="text-xl font-bold text-ink">
											Newsletter Subscribers
										</h2>
										<span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-xs font-bold text-ink">
											{subscribers.length} total
										</span>
									</div>
									<p className="text-xs text-ink/60 mt-1">
										Audiences subscribed to botanical remedies, wellness releases, and promotional privileges.
									</p>
								</div>

								{/* Action Buttons: Export CSV */}
								<div className="flex items-center gap-3">
									<button
										type="button"
										onClick={handleExportSubscribersCSV}
										className="flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition-all shadow-xs cursor-pointer"
										title="Export current subscriber list to CSV"
									>
										<Download className="h-4 w-4" />
										<span>Export CSV ({filteredSubscribers.length})</span>
									</button>
								</div>
							</div>

							{/* Search, Filter Pills & Quick Add */}
							<div className="mt-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
								{/* Search & Status Filters */}
								<div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 max-w-2xl">
									<div className="relative flex-1">
										<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink/40 pointer-events-none" />
										<input
											type="text"
											value={subscriberSearch}
											onChange={(e) => setSubscriberSearch(e.target.value)}
											placeholder="Search by email or acquisition source..."
											className="w-full rounded-xl border border-ink/15 py-2.5 pl-10 pr-4 text-xs text-ink placeholder:text-ink/40 focus:border-brand focus:outline-none"
										/>
									</div>

									{/* Status Filter Pills */}
									<div className="flex items-center gap-1.5 shrink-0">
										{[
											{ id: "all", label: `All (${subscribers.length})` },
											{
												id: "active",
												label: `Active (${subscribers.filter((s) => s.status === "active").length})`,
											},
											{
												id: "unsubscribed",
												label: `Unsubscribed (${subscribers.filter((s) => s.status === "unsubscribed").length})`,
											},
										].map((f) => (
											<button
												key={f.id}
												type="button"
												onClick={() => setSubscriberFilter(f.id)}
												className={`rounded-lg px-3 py-1.5 text-[11px] font-bold uppercase transition-colors cursor-pointer ${
													subscriberFilter === f.id
														? "bg-ink text-white"
														: "bg-ink/5 text-ink/70 hover:bg-ink/10"
												}`}
											>
												{f.label}
											</button>
										))}
									</div>
								</div>

								{/* Manual Quick Add Subscriber Form */}
								<form
									onSubmit={handleAddSubscriber}
									className="flex items-center gap-2 shrink-0"
								>
									<input
										type="email"
										required
										value={newSubEmail}
										onChange={(e) => setNewSubEmail(e.target.value)}
										placeholder="Add subscriber email..."
										className="rounded-xl border border-ink/15 px-3 py-2 text-xs text-ink placeholder:text-ink/40 focus:border-brand focus:outline-none min-w-[210px]"
									/>
									<button
										type="submit"
										disabled={addingSub || !newSubEmail.trim()}
										className="flex items-center gap-1.5 rounded-xl bg-ink hover:bg-brand px-3.5 py-2 text-xs font-bold text-white transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
									>
										<Plus className="h-3.5 w-3.5" />
										<span>{addingSub ? "Adding..." : "Add"}</span>
									</button>
								</form>
							</div>

							{/* Subscribers Data Table */}
							<div className="mt-6 rounded-2xl border border-ink/10 overflow-hidden">
								<table className="w-full text-left text-xs text-ink">
									<thead className="bg-ink/[0.02] border-b border-ink/10 uppercase tracking-wider text-ink/50 font-semibold">
										<tr>
											<th className="px-5 py-3.5">Subscriber</th>
											<th className="px-5 py-3.5">Status</th>
											<th className="px-5 py-3.5">Acquisition Source</th>
											<th className="px-5 py-3.5">Date Subscribed</th>
											<th className="px-5 py-3.5 text-right">Actions</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/5">
										{filteredSubscribers.map((sub, idx) => (
											<tr key={sub._id || idx} className="hover:bg-ink/[0.01] transition-colors">
												<td className="px-5 py-3.5">
													<div className="flex items-center gap-3">
														<div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-brand font-bold text-xs uppercase">
															{sub.email.charAt(0)}
														</div>
														<div>
															<p className="font-semibold text-ink font-mono text-xs">
																{sub.email}
															</p>
															<p className="text-[10px] text-ink/40">
																ID: {sub._id}
															</p>
														</div>
													</div>
												</td>
												<td className="px-5 py-3.5">
													<span
														className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
															sub.status === "active"
																? "bg-emerald-100 text-emerald-800"
																: "bg-gray-100 text-gray-700"
														}`}
													>
														<span
															className={`h-1.5 w-1.5 rounded-full ${
																sub.status === "active"
																	? "bg-emerald-500"
																	: "bg-gray-400"
															}`}
														/>
														<span>{sub.status || "active"}</span>
													</span>
												</td>
												<td className="px-5 py-3.5">
													<span className="inline-flex items-center rounded-md bg-ink/5 px-2.5 py-0.5 text-[11px] font-medium text-ink/80 capitalize">
														{(sub.source || "website").replace(/_/g, " ")}
													</span>
												</td>
												<td className="px-5 py-3.5 text-ink/60 whitespace-nowrap">
													{new Date(sub.createdAt).toLocaleDateString("en-IN", {
														day: "numeric",
														month: "short",
														year: "numeric",
														hour: "2-digit",
														minute: "2-digit",
													})}
												</td>
												<td className="px-5 py-3.5 text-right">
													<div className="flex items-center justify-end gap-2">
														<button
															type="button"
															onClick={() => handleToggleSubscriberStatus(sub)}
															className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
																sub.status === "active"
																	? "bg-amber-50 text-amber-900 hover:bg-amber-100"
																	: "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
															}`}
															title={
																sub.status === "active"
																	? "Mark as Unsubscribed"
																	: "Reactivate Subscription"
															}
														>
															{sub.status === "active" ? "Unsubscribe" : "Reactivate"}
														</button>
														<button
															type="button"
															onClick={() => handleDeleteSubscriber(sub._id, sub.email)}
															className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
															title="Delete subscriber permanently"
														>
															<Trash2 className="h-3.5 w-3.5" />
														</button>
													</div>
												</td>
											</tr>
										))}

										{filteredSubscribers.length === 0 && (
											<tr>
												<td
													colSpan="5"
													className="px-5 py-12 text-center text-ink/40"
												>
													<Mail className="h-8 w-8 mx-auto mb-2 text-ink/20" />
													<p className="font-semibold">No subscribers match your search.</p>
													{subscriberSearch && (
														<button
															type="button"
															onClick={() => setSubscriberSearch("")}
															className="mt-2 text-xs text-brand hover:underline font-bold"
														>
															Clear Search Filter
														</button>
													)}
												</td>
											</tr>
										)}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{/* TAB: WHATSAPP AUTOMATION HUB */}
				{activeTab === "automation" && (
					<div className="space-y-6 animate-in fade-in duration-150">
						{/* Hub Header & Meta Connection Banner */}
						<div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950 via-emerald-900 to-brand-dark p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
							<div className="absolute right-0 top-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
							
							<div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<span className="flex h-3 w-3 relative">
											<span
												className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
													automationConnection?.hasCredentials
														? "bg-emerald-400"
														: "bg-amber-400"
												}`}
											/>
											<span
												className={`relative inline-flex rounded-full h-3 w-3 ${
													automationConnection?.hasCredentials
														? "bg-emerald-500"
														: "bg-amber-500"
												}`}
											/>
										</span>
										<span className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
											Meta WhatsApp Cloud API Hub
										</span>
										<span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono font-bold text-white">
											v21.0
										</span>
									</div>
									<h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
										Automated Customer Messaging
									</h2>
									<p className="text-xs sm:text-sm text-emerald-100/70 max-w-2xl leading-relaxed">
										Trigger real-time transactional WhatsApp templates to customers on order placement, 
										payment confirmation, dispensary dispatch, and verified delivery.
									</p>
								</div>

								<div className="flex flex-wrap items-center gap-3">
									<button
										type="button"
										onClick={loadAutomationData}
										disabled={automationLoading}
										className="flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer backdrop-blur-xs border border-white/10"
									>
										<RefreshCw
											className={`h-3.5 w-3.5 ${
												automationLoading ? "animate-spin" : ""
											}`}
										/>
										<span>Refresh Status</span>
									</button>

									<button
										type="button"
										onClick={handleSaveAutomationSettings}
										disabled={automationSaving}
										className="flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer disabled:opacity-50"
									>
										{automationSaving ? (
											<RefreshCw className="h-3.5 w-3.5 animate-spin" />
										) : (
											<Check className="h-3.5 w-3.5" />
										)}
										<span>Save Trigger Config</span>
									</button>
								</div>
							</div>

							{/* Diagnostic Badges Grid */}
							<div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/10 text-xs">
								<div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-xs">
									<span className="text-[10px] uppercase font-bold text-emerald-200/60 block">
										Gateway Status
									</span>
									<div className="flex items-center gap-1.5 mt-1 font-bold text-white text-sm">
										<Radio className="h-3.5 w-3.5 text-emerald-400" />
										<span>
											{automationConnection?.hasCredentials
												? "Connected to Meta"
												: "Awaiting Credentials"}
										</span>
									</div>
								</div>

								<div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-xs">
									<div className="flex items-center justify-between">
										<span className="text-[10px] uppercase font-bold text-emerald-200/60 block">
											Phone Number ID
										</span>
										{automationConnection?.phoneNumberId && (
											<button
												type="button"
												onClick={() => handleCopyText(automationConnection.phoneNumberId, "badgePhoneId")}
												className="text-emerald-300 hover:text-white cursor-pointer"
												title="Copy Phone Number ID"
											>
												{copiedField === "badgePhoneId" ? (
													<Check className="h-3 w-3 text-emerald-400" />
												) : (
													<Copy className="h-3 w-3" />
												)}
											</button>
										)}
									</div>
									<span
										className="font-mono text-xs font-semibold text-emerald-300 mt-1 block truncate"
										title={automationConnection?.phoneNumberId}
									>
										{automationConnection?.phoneNumberId ||
											(automationConnection?.phoneNumberIdPresent
												? "Configured in .env"
												: "Missing from .env")}
									</span>
								</div>

								<div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-xs">
									<div className="flex items-center justify-between">
										<span className="text-[10px] uppercase font-bold text-emerald-200/60 block">
											System Access Token
										</span>
										{automationConnection?.accessTokenPresent && (
											<span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" title="Token Active" />
										)}
									</div>
									<span
										className="font-mono text-xs font-semibold text-emerald-300 mt-1 block truncate"
										title={automationConnection?.maskedAccessToken || "Configured in .env"}
									>
										{automationConnection?.maskedAccessToken ||
											(automationConnection?.accessTokenPresent
												? "Bearer Token Loaded"
												: "Missing from .env")}
									</span>
								</div>

								<div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-xs">
									<span className="text-[10px] uppercase font-bold text-emerald-200/60 block">
										Default Country Code
									</span>
									<span className="font-mono text-xs font-semibold text-emerald-300 mt-1 block">
										+{automationConnection?.defaultCountryCode || "91"} (India) • Auto-Normalize
									</span>
								</div>
							</div>
						</div>

						{/* Active Meta Cloud API Credentials Banner */}
						<div className="rounded-3xl border border-emerald-500/20 bg-emerald-50/50 p-5 sm:p-6 shadow-xs">
							<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
								<div className="space-y-1">
									<div className="flex items-center gap-2">
										<ShieldCheck className="h-4 w-4 text-emerald-700" />
										<span className="text-xs font-bold uppercase tracking-wider text-emerald-950">
											Meta Cloud API Active Credentials (backend/.env)
										</span>
										<span
											className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
												automationConnection?.hasCredentials
													? "bg-emerald-100 text-emerald-800"
													: "bg-amber-100 text-amber-800"
											}`}
										>
											{automationConnection?.hasCredentials ? "Active & Connected" : "Awaiting Credentials"}
										</span>
									</div>
									<p className="text-xs text-emerald-900/70">
										Credentials loaded by the backend server for dispatching verified WhatsApp templates.
									</p>
								</div>

								<div className="flex items-center gap-2">
									<span className="rounded-xl bg-white border border-emerald-200 px-3 py-1 text-xs font-mono font-bold text-emerald-900 shadow-xs">
										API: {automationConnection?.apiVersion || "v21.0"}
									</span>
								</div>
							</div>

							<div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
								<div className="rounded-2xl bg-white p-4 border border-emerald-200/60 shadow-xs flex items-center justify-between">
									<div className="min-w-0 flex-1 pr-2">
										<span className="text-[10px] font-bold uppercase tracking-wider text-ink/50 block">
											WHATSAPP_PHONE_NUMBER_ID
										</span>
										<span className="font-mono text-xs font-bold text-ink truncate block mt-1">
											{automationConnection?.phoneNumberId ||
												(automationConnection?.phoneNumberIdPresent
													? "Configured in backend/.env"
													: "Not set in backend/.env")}
										</span>
									</div>
									{automationConnection?.phoneNumberId && (
										<button
											type="button"
											onClick={() => handleCopyText(automationConnection.phoneNumberId, "phoneIdFull")}
											className="rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 p-2.5 transition-colors cursor-pointer shrink-0"
											title="Copy Phone Number ID"
										>
											{copiedField === "phoneIdFull" ? (
												<Check className="h-4 w-4 text-emerald-600" />
											) : (
												<Copy className="h-4 w-4" />
											)}
										</button>
									)}
								</div>

								<div className="rounded-2xl bg-white p-4 border border-emerald-200/60 shadow-xs flex items-center justify-between">
									<div className="min-w-0 flex-1 pr-2">
										<span className="text-[10px] font-bold uppercase tracking-wider text-ink/50 block">
											WHATSAPP_ACCESS_TOKEN
										</span>
										<span className="font-mono text-xs font-bold text-ink truncate block mt-1">
											{automationConnection?.maskedAccessToken ||
												(automationConnection?.accessTokenPresent
													? "Loaded from backend/.env"
													: "Not set in backend/.env")}
										</span>
									</div>
									<span className="rounded-xl bg-emerald-100/80 text-emerald-900 font-bold px-2.5 py-1 text-[10px] uppercase shrink-0">
										{automationConnection?.accessTokenPresent ? "Loaded" : "Missing"}
									</span>
								</div>
							</div>
						</div>

						{/* Section 1: Lifecycle Event Triggers & Meta Templates */}
						<div className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 shadow-xs space-y-6">
							<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-ink/10 pb-4">
								<div>
									<h3 className="text-base font-bold text-ink flex items-center gap-2">
										<Settings2 className="h-4 w-4 text-brand" />
										<span>Automated Lifecycle Event Triggers</span>
									</h3>
									<p className="text-xs text-ink/50 mt-0.5">
										Configure which customer events automatically trigger approved Meta WhatsApp templates.
									</p>
								</div>

								<div className="flex items-center gap-2">
									<span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 text-xs font-bold">
										{
											Object.values(automationSettings?.events || {}).filter(
												(e) => e.enabled
											).length
										}{" "}
										of 5 Events Active
									</span>
								</div>
							</div>

							<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
								{[
									{
										key: "order_placed",
										title: "Order Placed",
										icon: Package,
										template:
											automationSettings?.events?.order_placed?.templateName ||
											"avy_order_placed",
										description:
											"Dispatched instantly when a customer confirms an order via COD or completes checkout.",
										variables: [
											"customerName",
											"orderId",
											"amount",
											"itemCount",
											"deliveryAddress",
										],
									},
									{
										key: "order_confirmed",
										title: "Order Confirmed",
										icon: CheckCircle2,
										template:
											automationSettings?.events?.order_confirmed?.templateName ||
											"avy_order_confirmed",
										description:
											"Sent when an order is verified or online payment via Razorpay succeeds.",
										variables: [
											"customerName",
											"orderId",
											"amount",
											"itemCount",
											"deliveryAddress",
										],
									},
									{
										key: "order_shipped",
										title: "Order Shipped",
										icon: Truck,
										template:
											automationSettings?.events?.order_shipped?.templateName ||
											"avy_order_shipped",
										description:
											"Sent when order status changes to 'shipped' with dispatch tracking information.",
										variables: [
											"customerName",
											"orderId",
											"amount",
											"itemCount",
											"deliveryAddress",
										],
									},
									{
										key: "order_delivered",
										title: "Order Delivered",
										icon: Sparkles,
										template:
											automationSettings?.events?.order_delivered?.templateName ||
											"avy_order_delivered",
										description:
											"Sent upon delivery confirmation with guidance on herbal remedies and wellness.",
										variables: [
											"customerName",
											"orderId",
											"amount",
											"itemCount",
											"deliveryAddress",
										],
									},
									{
										key: "order_cancelled",
										title: "Order Cancelled",
										icon: AlertCircle,
										template:
											automationSettings?.events?.order_cancelled?.templateName ||
											"avy_order_cancelled",
										description:
											"Sent if an order is cancelled with support and refund assistance details.",
										variables: [
											"customerName",
											"orderId",
											"amount",
											"itemCount",
											"deliveryAddress",
										],
									},
								].map((evt) => {
									const Icon = evt.icon;
									const isEnabled = Boolean(
										automationSettings?.events?.[evt.key]?.enabled
									);
									const displayTemplate = String(evt.template || "");

									return (
										<div
											key={evt.key}
											className={`rounded-2xl border p-5 transition-all flex flex-col justify-between ${
												isEnabled
													? "border-emerald-500/40 bg-emerald-50/20 shadow-xs"
													: "border-ink/10 bg-ink/[0.01]"
											}`}
										>
											<div>
												<div className="flex items-start justify-between gap-3 mb-3">
													<div className="flex items-center gap-2.5">
														<div
															className={`flex h-9 w-9 items-center justify-center rounded-xl ${
																isEnabled
																	? "bg-emerald-600 text-white"
																	: "bg-ink/10 text-ink/60"
															}`}
														>
															<Icon className="h-4 w-4" />
														</div>
														<div>
															<h4 className="text-xs font-bold text-ink">
																{evt.title}
															</h4>
															<span className="font-mono text-[10px] text-ink/50">
																{displayTemplate}
															</span>
														</div>
													</div>

													{/* Toggle Switch */}
													<button
														type="button"
														onClick={() => handleToggleEvent(evt.key)}
														className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
															isEnabled ? "bg-emerald-600" : "bg-ink/20"
														}`}
													>
														<span
															className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
																isEnabled ? "translate-x-5" : "translate-x-0"
															}`}
														/>
													</button>
												</div>

												<p className="text-[11px] text-ink/60 leading-relaxed mb-4">
													{evt.description}
												</p>
											</div>

											<div className="space-y-3 pt-3 border-t border-ink/5">
												<div>
													<span className="text-[10px] font-bold uppercase tracking-wider text-ink/40 block mb-1">
														Positional Variables:
													</span>
													<div className="flex flex-wrap gap-1">
														{evt.variables.map((v, i) => (
															<span
																key={v}
																className="rounded bg-ink/5 px-1.5 py-0.5 text-[9px] font-mono text-ink/70"
															>
																{`{{${i + 1}}}`} {v}
															</span>
														))}
													</div>
												</div>

												<div className="flex items-center justify-between pt-1">
													<span
														className={`text-[10px] font-bold uppercase tracking-wider ${
															isEnabled ? "text-emerald-700" : "text-ink/40"
														}`}
													>
														● {isEnabled ? "Trigger Active" : "Disabled"}
													</span>

													<button
														type="button"
														onClick={() => {
															setTestForm((prev) => ({
																...prev,
																event: evt.key,
															}));
															window.scrollTo({
																top: document.getElementById("whatsapp-tester")
																	?.offsetTop - 80,
																behavior: "smooth",
															});
														}}
														className="text-[11px] font-bold text-brand hover:underline cursor-pointer"
													>
														Test in Simulator →
													</button>
												</div>
											</div>
										</div>
									);
								})}
							</div>
						</div>

						{/* Section 2: Interactive WhatsApp Simulator & Live Tester */}
						<div
							id="whatsapp-tester"
							className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 shadow-xs space-y-6"
						>
							<div className="border-b border-ink/10 pb-4">
								<h3 className="text-base font-bold text-ink flex items-center gap-2">
									<Terminal className="h-4 w-4 text-brand" />
									<span>Interactive WhatsApp Dispatch Simulator</span>
								</h3>
								<p className="text-xs text-ink/50 mt-0.5">
									Test template parameter assembly, preview raw Meta JSON payload, and send live WhatsApp test messages.
								</p>
							</div>

							<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
								{/* Left Form: Inputs */}
								<form
									onSubmit={handleRunWhatsAppTest}
									className="lg:col-span-5 space-y-4"
								>
									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
											Target Lifecycle Event
										</label>
										<select
											value={testForm.event}
											onChange={(e) =>
												setTestForm({ ...testForm, event: e.target.value })
											}
											className="w-full rounded-xl border border-ink/20 p-2.5 text-xs font-semibold text-ink bg-white focus:outline-none focus:border-brand"
										>
											<option value="order_placed">avy_order_placed (Order Placed)</option>
											<option value="order_confirmed">
												avy_order_confirmed (Order Confirmed)
											</option>
											<option value="order_shipped">
												avy_order_shipped (Order Shipped)
											</option>
											<option value="order_delivered">
												avy_order_delivered (Order Delivered)
											</option>
											<option value="order_cancelled">
												avy_order_cancelled (Order Cancelled)
											</option>
										</select>
									</div>

									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
											Recipient Phone Number
										</label>
										<div className="relative">
											<span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-ink/40">
												+91
											</span>
											<input
												type="text"
												required
												value={testForm.recipient}
												onChange={(e) =>
													setTestForm({
														...testForm,
														recipient: e.target.value,
													})
												}
												placeholder="9876543210"
												className="w-full rounded-xl border border-ink/20 py-2.5 pl-12 pr-4 text-xs font-mono text-ink focus:outline-none focus:border-brand"
											/>
										</div>
										<p className="text-[10px] text-ink/40 mt-1">
											Digits only. Automatically normalized with country code.
										</p>
									</div>

									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
											Sample Order Amount (₹)
										</label>
										<input
											type="number"
											value={testForm.amount}
											onChange={(e) =>
												setTestForm({ ...testForm, amount: e.target.value })
											}
											placeholder="999"
											className="w-full rounded-xl border border-ink/20 p-2.5 text-xs text-ink focus:outline-none focus:border-brand"
										/>
									</div>

									{/* Mode Switch: Dry Run vs Live Send */}
									<div className="rounded-2xl border border-ink/10 bg-ink/[0.02] p-3.5">
										<label className="flex items-center justify-between cursor-pointer">
											<div className="space-y-0.5">
												<span className="text-xs font-bold text-ink block">
													Live Meta Cloud Dispatch
												</span>
												<span className="text-[11px] text-ink/50 block">
													{testForm.live
														? "Will consume Meta API credit and send to actual WhatsApp."
														: "Dry Run: Previews formatted JSON without sending."}
												</span>
											</div>
											<input
												type="checkbox"
												checked={testForm.live}
												onChange={(e) =>
													setTestForm({ ...testForm, live: e.target.checked })
												}
												className="h-4 w-4 rounded text-brand focus:ring-brand"
											/>
										</label>
									</div>

									<button
										type="submit"
										disabled={testingWhatsApp}
										className={`w-full rounded-xl py-3 px-4 text-xs font-bold uppercase tracking-wider text-white transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 ${
											testForm.live
												? "bg-emerald-600 hover:bg-emerald-700"
												: "bg-ink hover:bg-brand"
										}`}
									>
										{testingWhatsApp ? (
											<>
												<RefreshCw className="h-4 w-4 animate-spin" />
												<span>Simulating Dispatch...</span>
											</>
										) : testForm.live ? (
											<>
												<Send className="h-4 w-4" />
												<span>Send Live WhatsApp Message</span>
											</>
										) : (
											<>
												<Terminal className="h-4 w-4" />
												<span>Execute Dry Run (Inspect Payload)</span>
											</>
										)}
									</button>
								</form>

								{/* Right: Live Payload Inspector & Result Display */}
								<div className="lg:col-span-7 space-y-4">
									<div className="rounded-2xl bg-ink text-white p-4 font-mono text-xs overflow-hidden shadow-inner">
										<div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
											<span className="text-[10px] uppercase font-bold text-emerald-400">
												Meta Graph API Payload Preview
											</span>
											<span className="text-[10px] text-white/50">
												POST /v21.0/messages
											</span>
										</div>

										<pre className="overflow-x-auto text-[11px] text-emerald-200/90 leading-relaxed">
											{testResult?.payload
												? JSON.stringify(testResult.payload, null, 2)
												: JSON.stringify(
														{
															messaging_product: "whatsapp",
															to: testForm.recipient
																? `91${testForm.recipient.replace(/\D/g, "")}`
																: "91XXXXXXXXXX",
															type: "template",
															template: {
																name:
																	automationSettings?.events?.[testForm.event]
																		?.templateName || testForm.event,
																language: { code: "en_US" },
																components: [
																	{
																		type: "body",
																		parameters: [
																			{ type: "text", text: "Test Customer" },
																			{
																				type: "text",
																				text: "0000000000000000TEST0001",
																			},
																			{
																				type: "text",
																				text: String(testForm.amount || 999),
																			},
																		],
																	},
																],
															},
														},
														null,
														2
													)}
										</pre>
									</div>

									{/* Result Card */}
									{testResult && (
										<div
											className={`rounded-2xl border p-4 text-xs ${
												testResult.error
													? "bg-red-50 border-red-200 text-red-900"
													: testResult.mode === "live"
														? "bg-emerald-50 border-emerald-200 text-emerald-950"
														: "bg-blue-50 border-blue-200 text-blue-950"
											}`}
										>
											<div className="flex items-center gap-2 font-bold mb-1">
												{testResult.error ? (
													<AlertCircle className="h-4 w-4 text-red-600" />
												) : (
													<CheckCircle className="h-4 w-4 text-emerald-600" />
												)}
												<span>
													{testResult.error
														? "Meta API Error Encountered"
														: testResult.message}
												</span>
											</div>

											{testResult.messageId && (
												<p className="font-mono text-[11px] mt-1 text-emerald-800">
													Meta Message ID: {testResult.messageId}
												</p>
											)}

											{testResult.error && (
												<p className="text-[11px] text-red-700 mt-1">
													{testResult.error}
												</p>
											)}
										</div>
									)}
								</div>
							</div>
						</div>

						{/* Section 3: WhatsApp Notification Audit Logs */}
						<div className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-8 shadow-xs space-y-4">
							<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-ink/10 pb-4">
								<div>
									<h3 className="text-base font-bold text-ink flex items-center gap-2">
										<FileText className="h-4 w-4 text-brand" />
										<span>WhatsApp & Notification Delivery Logs</span>
									</h3>
									<p className="text-xs text-ink/50 mt-0.5">
										Audited transactional dispatch log across all customer orders.
									</p>
								</div>

								{/* Log Filter Pills */}
								<div className="flex items-center gap-2">
									{["all", "sent", "failed"].map((f) => (
										<button
											key={f}
											type="button"
											onClick={() => setLogFilter(f)}
											className={`rounded-lg px-3 py-1 text-[11px] font-bold uppercase transition-colors cursor-pointer ${
												logFilter === f
													? "bg-ink text-white"
													: "bg-ink/5 text-ink/70 hover:bg-ink/10"
											}`}
										>
											{f}
										</button>
									))}
								</div>
							</div>

							{/* Logs Table */}
							<div className="rounded-2xl border border-ink/10 overflow-hidden">
								<table className="w-full text-left text-xs text-ink">
									<thead className="bg-ink/[0.02] border-b border-ink/10 uppercase tracking-wider text-ink/50 font-semibold">
										<tr>
											<th className="px-5 py-3">Timestamp</th>
											<th className="px-5 py-3">Recipient & Order</th>
											<th className="px-5 py-3">Event Trigger</th>
											<th className="px-5 py-3">Channel</th>
											<th className="px-5 py-3">Delivery Status</th>
											<th className="px-5 py-3 font-mono">Meta ID / Error</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/5">
										{notificationLogs
											.filter((l) => {
												if (logFilter === "sent") return l.status === "sent";
												if (logFilter === "failed") return l.status === "failed";
												return true;
											})
											.slice(0, 20)
											.map((log, idx) => (
												<tr key={log._id || idx} className="hover:bg-ink/[0.01]">
													<td className="px-5 py-3 text-ink/60 whitespace-nowrap">
														{new Date(log.sentAt).toLocaleString()}
													</td>
													<td className="px-5 py-3">
														<p className="font-bold text-ink font-mono">
															{log.contactPhone || "—"}
														</p>
														<p className="text-[10px] text-ink/50">
															{log.customerName} • Order #{String(log.orderId || "").slice(-6).toUpperCase()}
														</p>
													</td>
													<td className="px-5 py-3 font-semibold text-ink">
														<span className="rounded-md bg-ink/5 px-2 py-0.5 font-mono text-[10px]">
															{log.event}
														</span>
													</td>
													<td className="px-5 py-3">
														<span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800">
															<MessageCircle className="h-3 w-3 text-emerald-600" />
															<span>{log.channel || "whatsapp"}</span>
														</span>
													</td>
													<td className="px-5 py-3">
														<span
															className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
																log.status === "sent"
																	? "bg-emerald-100 text-emerald-800"
																	: "bg-red-100 text-red-800"
															}`}
														>
															{log.status === "sent" ? "Delivered" : "Failed"}
														</span>
													</td>
													<td className="px-5 py-3 font-mono text-[11px] text-ink/60 truncate max-w-xs">
														{log.messageId || log.error || "—"}
													</td>
												</tr>
											))}
										{notificationLogs.length === 0 && (
											<tr>
												<td
													colSpan="6"
													className="px-5 py-8 text-center text-ink/40"
												>
													No WhatsApp notifications logged yet. Trigger an automated order event or use the simulator above.
												</td>
											</tr>
										)}
									</tbody>
								</table>
							</div>
						</div>
					</div>
				)}

				{/* TAB 5: SYSTEM DIAGNOSTICS & KEYS */}
				{activeTab === "system" && (
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-150">
						<div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs space-y-4">
							<h3 className="text-sm font-bold uppercase tracking-wider text-ink flex items-center gap-2">
								<Key className="h-4 w-4 text-brand" />
								<span>Gateway & Credentials Status</span>
							</h3>

							<div className="space-y-3 text-xs">
								<div className="flex items-center justify-between p-3 rounded-xl bg-ink/[0.02] border border-ink/5">
									<span className="font-semibold text-ink">API Endpoint Base</span>
									<span className="font-mono text-ink/70">
										{import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}
									</span>
								</div>

								<div className="flex items-center justify-between p-3 rounded-xl bg-ink/[0.02] border border-ink/5">
									<span className="font-semibold text-ink">Razorpay Gateway Key</span>
									<span className="font-mono text-emerald-700 font-bold">
										rzp_test_Sk1dkDx87k6FxW (Test Mode Active)
									</span>
								</div>

								<div className="flex items-center justify-between p-3 rounded-xl bg-ink/[0.02] border border-ink/5">
									<span className="font-semibold text-ink">AES-256 Storage Cipher</span>
									<span className="font-mono text-emerald-700 font-bold">
										✓ Active & Encrypted
									</span>
								</div>

								<div className="flex items-center justify-between p-3 rounded-xl bg-ink/[0.02] border border-ink/5">
									<span className="font-semibold text-ink">Cash on Delivery (COD)</span>
									<span className="font-bold text-emerald-700">✓ Enabled</span>
								</div>
							</div>
						</div>

						<div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-xs space-y-4">
							<h3 className="text-sm font-bold uppercase tracking-wider text-ink flex items-center gap-2">
								<Sparkles className="h-4 w-4 text-brand" />
								<span>Backend Services Health</span>
							</h3>

							<div className="space-y-3 text-xs">
								<div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-200">
									<span className="font-semibold text-emerald-900">
										MongoDB Atlas Connection
									</span>
									<span className="font-bold text-emerald-800">
										● Connected & Verified
									</span>
								</div>

								<div className="flex items-center justify-between p-3 rounded-xl bg-blue-50 border border-blue-200">
									<span className="font-semibold text-blue-900">JWT Token Expiry</span>
									<span className="font-bold text-blue-800">7 Days Rolling</span>
								</div>

								<div className="flex items-center justify-between p-3 rounded-xl bg-ink/[0.02] border border-ink/5">
									<span className="font-semibold text-ink">Order Stock Auto-Decrement</span>
									<span className="font-bold text-ink">✓ Enabled on Confirm</span>
								</div>
							</div>
						</div>
					</div>
				)}

				{/* TAB: COUPONS & PROMOTIONS ENGINE */}
				{activeTab === "coupons" && (
					<div className="space-y-6 animate-in fade-in duration-150">
						{/* Top stat cards */}
						<div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
							<div className="rounded-2xl border border-ink/10 bg-white p-5 shadow-xs">
								<div className="flex items-center justify-between text-ink/50 text-xs mb-2">
									<span className="font-semibold uppercase tracking-wider">Total Coupons</span>
									<Tag className="h-4 w-4 text-brand" />
								</div>
								<div className="text-2xl font-extrabold text-ink">{coupons.length}</div>
								<p className="text-[11px] text-ink/50 mt-1">Configured in dispensary</p>
							</div>

							<div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
								<div className="flex items-center justify-between text-emerald-800 text-xs mb-2">
									<span className="font-semibold uppercase tracking-wider">Live & Active</span>
									<CheckCircle2 className="h-4 w-4 text-emerald-600" />
								</div>
								<div className="text-2xl font-extrabold text-emerald-900">
									{coupons.filter((c) => c.status === "active").length}
								</div>
								<p className="text-[11px] text-emerald-700/80 mt-1">Ready for redemption</p>
							</div>

							<div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 shadow-xs">
								<div className="flex items-center justify-between text-indigo-800 text-xs mb-2">
									<span className="font-semibold uppercase tracking-wider">Free Shipping</span>
									<Truck className="h-4 w-4 text-indigo-600" />
								</div>
								<div className="text-2xl font-extrabold text-indigo-900">
									{coupons.filter((c) => c.type === "free_shipping").length}
								</div>
								<p className="text-[11px] text-indigo-700/80 mt-1">Delivery fee waivers</p>
							</div>

							<div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
								<div className="flex items-center justify-between text-amber-800 text-xs mb-2">
									<span className="font-semibold uppercase tracking-wider">Total Redemptions</span>
									<Sparkles className="h-4 w-4 text-amber-600" />
								</div>
								<div className="text-2xl font-extrabold text-amber-900">
									{coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0)}
								</div>
								<p className="text-[11px] text-amber-700/80 mt-1">Completed orders</p>
							</div>
						</div>

						{/* Action & Filter Toolbar */}
						<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-ink/10 bg-white p-5 shadow-xs">
							<div className="flex flex-wrap items-center gap-2 flex-1">
								<div className="relative min-w-[200px] flex-1 max-w-md">
									<Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink/40" />
									<input
										type="text"
										value={couponSearch}
										onChange={(e) => setCouponSearch(e.target.value)}
										placeholder="Search by code, description..."
										className="w-full rounded-xl border border-ink/15 py-2 pl-9 pr-3 text-xs text-ink placeholder:text-ink/40 focus:border-brand focus:outline-none"
									/>
									{couponSearch && (
										<button
											type="button"
											onClick={() => setCouponSearch("")}
											className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink cursor-pointer"
										>
											<X className="h-3 w-3" />
										</button>
									)}
								</div>

								{/* Type Filter */}
								<select
									value={couponFilter}
									onChange={(e) => setCouponFilter(e.target.value)}
									className="rounded-xl border border-ink/15 bg-white py-2 px-3 text-xs font-medium text-ink focus:border-brand focus:outline-none cursor-pointer"
								>
									<option value="all">All Coupons</option>
									<option value="active">Active Only</option>
									<option value="inactive">Inactive Only</option>
									<option value="percentage">Percentage (%)</option>
									<option value="fixed">Fixed Flat (₹)</option>
									<option value="free_shipping">Free Shipping</option>
								</select>
							</div>

							<button
								type="button"
								onClick={handleOpenCreateCoupon}
								className="flex items-center justify-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand transition-colors cursor-pointer whitespace-nowrap"
							>
								<Plus className="h-3.5 w-3.5" />
								<span>Create Coupon</span>
							</button>
						</div>

						{/* Coupons Table */}
						<div className="rounded-3xl border border-ink/10 bg-white shadow-xs overflow-hidden">
							<div className="p-5 border-b border-ink/10 flex items-center justify-between">
								<div className="flex items-center gap-2">
									<Tag className="h-4 w-4 text-brand" />
									<h3 className="text-sm font-bold uppercase tracking-wider text-ink">
										Dispensary Coupons & Vouchers
									</h3>
								</div>
								<span className="text-xs text-ink/50 font-semibold">
									Showing {filteredCoupons.length} of {coupons.length}
								</span>
							</div>

							{filteredCoupons.length === 0 ? (
								<div className="p-12 text-center space-y-3">
									<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-ink/40">
										<Ticket className="h-6 w-6" />
									</div>
									<h4 className="text-sm font-bold text-ink">No Coupons Found</h4>
									<p className="text-xs text-ink/50 max-w-sm mx-auto">
										{couponSearch || couponFilter !== "all"
											? "No coupons match your filter criteria."
											: "No coupons have been configured yet. Create one to reward customers."}
									</p>
									<button
										type="button"
										onClick={handleOpenCreateCoupon}
										className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-brand cursor-pointer mt-2"
									>
										<Plus className="h-3.5 w-3.5" />
										<span>Create First Coupon</span>
									</button>
								</div>
							) : (
								<div className="overflow-x-auto">
									<table className="w-full text-left text-xs">
										<thead className="bg-ink/[0.02] border-b border-ink/10 text-[11px] font-bold uppercase tracking-wider text-ink/60">
											<tr>
												<th className="py-3 px-5">Coupon Code</th>
												<th className="py-3 px-4">Discount Perk</th>
												<th className="py-3 px-4">Min Order</th>
												<th className="py-3 px-4">Usage / Limit</th>
												<th className="py-3 px-4">Expiry</th>
												<th className="py-3 px-4">Status</th>
												<th className="py-3 px-5 text-right">Actions</th>
											</tr>
										</thead>
										<tbody className="divide-y divide-ink/10">
											{filteredCoupons.map((coupon) => {
												const isExpired =
													coupon.expiryDate && new Date(coupon.expiryDate) < new Date();
												return (
													<tr key={coupon._id} className="hover:bg-ink/[0.01] transition-colors">
														<td className="py-3.5 px-5">
															<div className="flex items-center gap-2">
																<span className="font-mono font-extrabold text-xs text-ink bg-ink/5 px-2 py-0.5 rounded-lg border border-ink/10">
																	{coupon.code}
																</span>
																<button
																	type="button"
																	onClick={() => handleCopyText(coupon.code, `coupon_${coupon._id}`)}
																	title="Copy code"
																	className="text-ink/40 hover:text-ink cursor-pointer"
																>
																	{copiedField === `coupon_${coupon._id}` ? (
																		<Check className="h-3 w-3 text-emerald-600" />
																	) : (
																		<Copy className="h-3 w-3" />
																	)}
																</button>
															</div>
															{coupon.description && (
																<p className="text-[11px] text-ink/50 mt-0.5 max-w-xs truncate">
																	{coupon.description}
																</p>
															)}
														</td>

														<td className="py-3.5 px-4 font-semibold text-ink">
															{coupon.type === "percentage" && (
																<div className="flex items-center gap-1.5 text-emerald-700">
																	<Percent className="h-3.5 w-3.5 shrink-0" />
																	<span>{coupon.value}% Off</span>
																	{coupon.maxDiscount > 0 && (
																		<span className="text-[10px] text-ink/50 font-normal">
																			(Max ₹{coupon.maxDiscount})
																		</span>
																	)}
																</div>
															)}
															{coupon.type === "fixed" && (
																<div className="flex items-center gap-1.5 text-blue-700">
																	<DollarSign className="h-3.5 w-3.5 shrink-0" />
																	<span>Flat ₹{coupon.value} Off</span>
																</div>
															)}
															{coupon.type === "free_shipping" && (
																<div className="flex items-center gap-1.5 text-indigo-700">
																	<Truck className="h-3.5 w-3.5 shrink-0" />
																	<span>Free Standard Shipping</span>
																</div>
															)}
														</td>

														<td className="py-3.5 px-4 text-ink/70">
															{coupon.minOrderAmount > 0 ? `₹${coupon.minOrderAmount}` : "None (₹0)"}
														</td>

														<td className="py-3.5 px-4 text-ink/70">
															<span className="font-semibold text-ink">{coupon.usedCount || 0}</span>
															<span className="text-ink/40">
																{" "}
																/ {coupon.usageLimit ? coupon.usageLimit : "∞"}
															</span>
														</td>

														<td className="py-3.5 px-4">
															{coupon.expiryDate ? (
																<span
																	className={`font-medium ${
																		isExpired ? "text-rose-600 font-bold" : "text-ink/70"
																	}`}
																>
																	{new Date(coupon.expiryDate).toLocaleDateString("en-IN", {
																		day: "numeric",
																		month: "short",
																		year: "numeric",
																	})}
																	{isExpired && " (Expired)"}
																</span>
															) : (
																<span className="text-ink/40">Never</span>
															)}
														</td>

														<td className="py-3.5 px-4">
															<button
																type="button"
																onClick={() => handleToggleCouponStatus(coupon)}
																className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
																	coupon.status === "active"
																		? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
																		: "bg-ink/10 text-ink/60 hover:bg-ink/20"
																}`}
																title="Click to toggle status"
															>
																<span
																	className={`h-1.5 w-1.5 rounded-full ${
																		coupon.status === "active" ? "bg-emerald-600" : "bg-ink/40"
																	}`}
																/>
																<span>{coupon.status === "active" ? "Active" : "Inactive"}</span>
															</button>
														</td>

														<td className="py-3.5 px-5 text-right">
															<div className="flex items-center justify-end gap-1.5">
																<button
																	type="button"
																	onClick={() => handleOpenEditCoupon(coupon)}
																	className="p-1.5 rounded-lg border border-ink/10 text-ink/70 hover:text-ink hover:bg-ink/5 cursor-pointer"
																	title="Edit Coupon"
																>
																	<Edit3 className="h-3.5 w-3.5" />
																</button>
																<button
																	type="button"
																	onClick={() => handleDeleteCoupon(coupon)}
																	disabled={deletingCouponId === coupon._id}
																	className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer disabled:opacity-50"
																	title="Delete Coupon"
																>
																	<Trash2 className="h-3.5 w-3.5" />
																</button>
															</div>
														</td>
													</tr>
												);
											})}
										</tbody>
									</table>
								</div>
							)}
						</div>
					</div>
				)}

				{/* MODAL 1: INSPECT ORDER */}
				{inspectOrder && (
					<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
						<div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
							<button
								type="button"
								onClick={() => setInspectOrder(null)}
								className="absolute right-5 top-5 p-2 rounded-full hover:bg-ink/5 text-ink/60 hover:text-ink cursor-pointer"
							>
								<X className="h-5 w-5" />
							</button>

							<div className="border-b border-ink/10 pb-4 mb-6">
								<span className="text-[10px] font-bold uppercase tracking-widest text-brand">
									Order Inspection
								</span>
								<h2 className="text-xl font-bold text-ink">
									#{inspectOrder._id.toString().toUpperCase()}
								</h2>
								<p className="text-xs text-ink/50 mt-1">
									Placed on {new Date(inspectOrder.createdAt).toLocaleString()}
								</p>
							</div>

							{/* Customer & Delivery */}
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-xs bg-ink/[0.02] p-4 rounded-2xl border border-ink/5">
								<div>
									<h4 className="font-bold text-ink uppercase tracking-wider text-[10px] text-ink/50 mb-1">
										Customer Details
									</h4>
									<p className="font-semibold text-ink">
										{inspectOrder.customerName ||
											inspectOrder.shippingAddress?.name ||
											"Valued Member"}
									</p>
									<p className="text-ink/70">
										{inspectOrder.contactEmail ||
											inspectOrder.shippingAddress?.email}
									</p>
									<p className="text-ink/70">
										Ph:{" "}
										{inspectOrder.contactPhone ||
											inspectOrder.shippingAddress?.phone ||
											"Not provided"}
									</p>
									{(inspectOrder.contactPhone ||
										inspectOrder.shippingAddress?.phone) && (
										<div className="mt-2">
											<a
												href={getWhatsAppChatUrl(
													inspectOrder.contactPhone ||
														inspectOrder.shippingAddress?.phone,
													inspectOrder
												)}
												target="_blank"
												rel="noopener noreferrer"
												className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white transition-colors shadow-2xs"
											>
												<MessageCircle className="h-3.5 w-3.5" />
												<span>1-Click WhatsApp Chat</span>
											</a>
										</div>
									)}
								</div>

								<div>
									<h4 className="font-bold text-ink uppercase tracking-wider text-[10px] text-ink/50 mb-1">
										Shipping Address
									</h4>
									<p className="text-ink/80">
										{inspectOrder.shippingAddress?.addressLine1}
									</p>
									<p className="text-ink/80">
										{inspectOrder.shippingAddress?.city},{" "}
										{inspectOrder.shippingAddress?.state} -{" "}
										{inspectOrder.shippingAddress?.pinCode}
									</p>
									<p className="text-ink/60">
										{inspectOrder.shippingAddress?.country || "India"}
									</p>
								</div>
							</div>

							{/* Items */}
							<div className="space-y-3 mb-6">
								<h4 className="font-bold text-ink uppercase tracking-wider text-[10px] text-ink/50">
									Purchased Formulations ({inspectOrder.items?.length || 0})
								</h4>
								<div className="divide-y divide-ink/10 border-y border-ink/10">
									{inspectOrder.items?.map((item, idx) => (
										<div
											key={idx}
											className="py-3 flex items-center justify-between text-xs"
										>
											<div className="flex items-center gap-3">
												<div className="h-10 w-10 rounded-lg overflow-hidden bg-ink/5 border border-ink/10">
													<img
														src={
															item.image?.startsWith("http") ||
															item.image?.startsWith("/")
																? item.image
																: `/${item.image || "4.jpg"}`
														}
														alt={item.title}
														className="h-full w-full object-cover"
														onError={(e) => {
															e.currentTarget.onerror = null;
															e.currentTarget.src = "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k";
														}}
													/>
												</div>
												<div>
													<p className="font-bold text-ink">{item.title}</p>
													<p className="text-[11px] text-ink/50">
														Qty: {item.quantity} × ₹{item.price}
													</p>
												</div>
											</div>
											<span className="font-bold text-ink">
												₹{item.price * item.quantity}
											</span>
										</div>
									))}
								</div>

								<div className="flex justify-between items-center text-sm font-bold text-ink pt-2">
									<span>Total Paid / Payable</span>
									<span className="text-base text-brand">
										₹{inspectOrder.totalAmount}
									</span>
								</div>
							</div>

							{/* Payment identifiers */}
							<div className="p-3.5 rounded-xl bg-ink/[0.02] border border-ink/5 text-xs space-y-1 mb-6">
								<div className="flex justify-between">
									<span className="text-ink/50">Payment Method:</span>
									<span className="font-bold uppercase">
										{inspectOrder.paymentMethod}
									</span>
								</div>
								<div className="flex justify-between">
									<span className="text-ink/50">Payment Status:</span>
									<span className="font-bold uppercase text-emerald-700">
										{inspectOrder.paymentStatus}
									</span>
								</div>
								{inspectOrder.razorpayPaymentId && (
									<div className="flex justify-between">
										<span className="text-ink/50">Razorpay Payment ID:</span>
										<span className="font-mono text-[11px]">
											{inspectOrder.razorpayPaymentId}
										</span>
									</div>
								)}
								{inspectOrder.razorpayOrderId && (
									<div className="flex justify-between">
										<span className="text-ink/50">Razorpay Order ID:</span>
										<span className="font-mono text-[11px]">
											{inspectOrder.razorpayOrderId}
										</span>
									</div>
								)}
							</div>

							{/* Direct WhatsApp Notification Trigger */}
							<div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 mb-4">
								<div className="flex items-center justify-between mb-1.5">
									<span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
										<MessageSquare className="h-4 w-4 text-emerald-700" />
										<span>Meta WhatsApp Lifecycle Trigger</span>
									</span>
									<span className="text-[10px] text-emerald-800 font-semibold uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded-full">
										Direct Dispatch
									</span>
								</div>
								<p className="text-[11px] text-ink/60 mb-3">
									Send an immediate verified WhatsApp template notification to{" "}
									<strong className="text-ink">
										{inspectOrder.contactPhone ||
											inspectOrder.shippingAddress?.phone ||
											"Customer"}
									</strong>.
								</p>
								<div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
									<select
										value={manualTriggerEvent}
										onChange={(e) => setManualTriggerEvent(e.target.value)}
										className="rounded-xl border border-ink/20 bg-white p-2 text-xs font-semibold text-ink flex-1 focus:outline-none focus:border-brand"
									>
										<option value="order_placed">avy_order_placed (Order Placed Alert)</option>
										<option value="order_confirmed">
											avy_order_confirmed (Order Confirmed)
										</option>
										<option value="order_shipped">
											avy_order_shipped (Order Shipped)
										</option>
										<option value="order_delivered">
											avy_order_delivered (Order Delivered)
										</option>
										<option value="order_cancelled">
											avy_order_cancelled (Order Cancelled)
										</option>
									</select>
									<button
										type="button"
										disabled={
											manualTriggerLoading ||
											!(
												inspectOrder.contactPhone ||
												inspectOrder.shippingAddress?.phone
											)
										}
										onClick={() =>
											handleTriggerOrderNotification(
												inspectOrder,
												manualTriggerEvent
											)
										}
										className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
									>
										{manualTriggerLoading ? (
											<RefreshCw className="h-3.5 w-3.5 animate-spin" />
										) : (
											<Send className="h-3.5 w-3.5" />
										)}
										<span>Send Update</span>
									</button>
								</div>
							</div>

							{/* Modal Controls */}
							<div className="flex justify-between items-center pt-2">
								<div className="flex items-center gap-2">
									<span className="text-xs text-ink/60 font-medium">
										Change Status:
									</span>
									<select
										value={inspectOrder.orderStatus}
										onChange={(e) => {
											handleUpdateOrderStatus(inspectOrder._id, e.target.value);
											setInspectOrder((prev) => ({
												...prev,
												orderStatus: e.target.value,
											}));
										}}
										className="rounded-lg border border-ink/20 px-2 py-1 text-xs font-bold"
									>
										<option value="pending">Pending</option>
										<option value="confirmed">Confirmed</option>
										<option value="processing">Processing</option>
										<option value="shipped">Shipped</option>
										<option value="delivered">Delivered</option>
										<option value="cancelled">Cancelled</option>
									</select>
								</div>

								<button
									type="button"
									onClick={() => setInspectOrder(null)}
									className="rounded-xl bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-white"
								>
									Close
								</button>
							</div>
						</div>
					</div>
				)}

				{/* MODAL 2: ADD / EDIT PRODUCT */}
				{productModal.isOpen && (
					<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
						<div className="relative w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
							<button
								type="button"
								onClick={() =>
									setProductModal({ isOpen: false, mode: "create", data: null })
								}
								className="absolute right-5 top-5 p-2 rounded-full hover:bg-ink/5 text-ink/60 hover:text-ink cursor-pointer"
							>
								<X className="h-5 w-5" />
							</button>

							<h2 className="text-lg font-bold text-ink mb-1">
								{productModal.mode === "create"
									? "Add New Botanical Formulation"
									: "Edit Product Details"}
							</h2>
							<p className="text-xs text-ink/50 mb-6">
								{productModal.mode === "create"
									? "Publish a new remedy to the live catalog."
									: "Modify prices, inventory stock, or specs."}
							</p>

							<form onSubmit={handleSaveProduct} className="space-y-4">
								<div>
									<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
										Product Title
									</label>
									<input
										type="text"
										required
										value={productForm.title}
										onChange={(e) =>
											setProductForm({ ...productForm, title: e.target.value })
										}
										placeholder="e.g. Ashwagandha Gold 1000mg"
										className="w-full rounded-xl border border-ink/20 p-2.5 text-xs text-ink"
									/>
								</div>

								<div className="grid grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
											Price (₹)
										</label>
										<input
											type="number"
											required
											value={productForm.price}
											onChange={(e) =>
												setProductForm({
													...productForm,
													price: e.target.value,
												})
											}
											placeholder="899"
											className="w-full rounded-xl border border-ink/20 p-2.5 text-xs text-ink"
										/>
									</div>

									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
											Original Price (₹)
										</label>
										<input
											type="number"
											value={productForm.originalPrice}
											onChange={(e) =>
												setProductForm({
													...productForm,
													originalPrice: e.target.value,
												})
											}
											placeholder="1199"
											className="w-full rounded-xl border border-ink/20 p-2.5 text-xs text-ink"
										/>
									</div>
								</div>

								<div className="grid grid-cols-2 gap-4">
									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
											Stock Quantity
										</label>
										<input
											type="number"
											required
											value={productForm.stock}
											onChange={(e) =>
												setProductForm({
													...productForm,
													stock: e.target.value,
												})
											}
											placeholder="50"
											className="w-full rounded-xl border border-ink/20 p-2.5 text-xs text-ink"
										/>
									</div>

									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
											Category Key
										</label>
										<select
											value={productForm.categoryKey}
											onChange={(e) =>
												setProductForm({
													...productForm,
													categoryKey: e.target.value,
													categoryName:
														e.target.value === "juices"
															? "Juices & Tonics"
															: e.target.value === "capsules"
																? "Botanical Capsules"
																: "Drops & Tinctures",
												})
											}
											className="w-full rounded-xl border border-ink/20 p-2.5 text-xs text-ink bg-white"
										>
											<option value="juices">Juices & Tonics</option>
											<option value="capsules">Botanical Capsules</option>
											<option value="drops">Drops & Tinctures</option>
										</select>
									</div>
								</div>

								<div>
									<div className="flex items-center justify-between mb-1.5">
										<label className="block text-xs font-bold uppercase tracking-wider text-ink">
											Product Image
										</label>
										<span className="text-[10px] text-ink/50 font-medium">
											UploadThing Direct Upload
										</span>
									</div>

									{/* UploadThing Upload & Preview Box */}
									<div className="rounded-2xl border-2 border-dashed border-ink/15 p-4 text-center hover:border-brand/40 transition-colors bg-ink/[0.015]">
										{productForm.imageUrl ? (
											<div className="flex flex-col sm:flex-row items-center gap-4 text-left">
												<div className="relative h-20 w-20 rounded-xl overflow-hidden bg-ink/5 border border-ink/10 shrink-0 shadow-xs">
													<img
														src={
															productForm.imageUrl.startsWith("http") ||
															productForm.imageUrl.startsWith("/")
																? productForm.imageUrl
																: `/${productForm.imageUrl}`
														}
														alt="Product preview"
														className="h-full w-full object-cover"
													/>
												</div>
												<div className="flex-1 min-w-0">
													<p className="text-xs font-bold text-ink truncate font-mono">
														{productForm.imageUrl}
													</p>
													<p className="text-[11px] text-ink/50 mt-0.5">
														{productForm.imageUrl.startsWith("http")
															? "Hosted on UploadThing or external CDN"
															: "Local botanical asset path"}
													</p>
													<div className="mt-2.5 flex items-center gap-2.5">
														<label className="cursor-pointer rounded-lg bg-ink/10 hover:bg-ink/20 px-3 py-1.5 text-[11px] font-bold text-ink transition-colors inline-flex items-center gap-1.5 shadow-2xs">
															{uploadingImage ? (
																<RefreshCw className="h-3.5 w-3.5 animate-spin text-brand" />
															) : (
																<UploadCloud className="h-3.5 w-3.5 text-brand" />
															)}
															<span>
																{uploadingImage
																	? "Uploading..."
																	: "Replace Image via UploadThing"}
															</span>
															<input
																type="file"
																accept="image/*"
																disabled={uploadingImage}
																onChange={handleImageFileUpload}
																className="hidden"
															/>
														</label>
														<button
															type="button"
															onClick={() =>
																setProductForm((prev) => ({
																	...prev,
																	imageUrl: "",
																}))
															}
															className="text-[11px] text-red-600 hover:text-red-700 font-semibold underline cursor-pointer"
														>
															Clear
														</button>
													</div>
												</div>
											</div>
										) : (
											<label className="flex flex-col items-center justify-center cursor-pointer py-3 group">
												<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/10 text-brand mb-2.5 group-hover:bg-brand group-hover:text-white transition-colors shadow-xs">
													{uploadingImage ? (
														<RefreshCw className="h-5 w-5 animate-spin" />
													) : (
														<UploadCloud className="h-5 w-5" />
													)}
												</div>
												<p className="text-xs font-bold text-ink group-hover:text-brand transition-colors">
													{uploadingImage
														? "Uploading to UploadThing..."
														: "Click to upload image to UploadThing"}
												</p>
												<p className="text-[10px] text-ink/40 mt-1">
													PNG, JPG, WebP up to 10MB • Auto-saved to UploadThing
												</p>
												<input
													type="file"
													accept="image/*"
													disabled={uploadingImage}
													onChange={handleImageFileUpload}
													className="hidden"
												/>
											</label>
										)}
									</div>

									{uploadError && (
										<div className="mt-2 rounded-xl bg-red-50 border border-red-200 p-2.5 text-[11px] text-red-700 flex items-center gap-2">
											<AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-600" />
											<span>{uploadError}</span>
										</div>
									)}

									{/* Manual URL Input Fallback */}
									<div className="mt-2.5">
										<input
											type="text"
											value={productForm.imageUrl}
											onChange={(e) =>
												setProductForm({
													...productForm,
													imageUrl: e.target.value,
												})
											}
											placeholder="Or enter a direct image URL"
											className="w-full rounded-xl border border-ink/20 p-2 text-xs text-ink font-mono"
										/>
									</div>
								</div>

								<div>
									<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1">
										Description
									</label>
									<textarea
										rows={3}
										value={productForm.description}
										onChange={(e) =>
											setProductForm({
												...productForm,
												description: e.target.value,
											})
										}
										placeholder="Describe the Ayurvedic extraction, herbal constituents, and clinical wellness goals..."
										className="w-full rounded-xl border border-ink/20 p-2.5 text-xs text-ink"
									/>
								</div>

								<div className="flex items-center justify-end gap-3 pt-4 border-t border-ink/10">
									<button
										type="button"
										onClick={() =>
											setProductModal({
												isOpen: false,
												mode: "create",
												data: null,
											})
										}
										className="rounded-xl border border-ink/20 px-4 py-2.5 text-xs font-semibold text-ink"
									>
										Cancel
									</button>
									<button
										type="submit"
										disabled={actionLoading}
										className="rounded-xl bg-brand px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-dark cursor-pointer disabled:opacity-50"
									>
										{actionLoading
											? "Saving..."
											: productModal.mode === "create"
												? "Create Product"
												: "Save Changes"}
									</button>
								</div>
							</form>
						</div>
					</div>
				)}

				{/* MODAL 3: MANUAL REFUND RECORDING */}
				{manualRefundModal.isOpen && manualRefundModal.order && (
					<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
						<div className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
							<button
								type="button"
								onClick={() =>
									setManualRefundModal({ isOpen: false, order: null, notes: "" })
								}
								className="absolute right-5 top-5 p-2 rounded-full hover:bg-ink/5 text-ink/60 hover:text-ink cursor-pointer"
							>
								<X className="h-5 w-5" />
							</button>

							<div className="flex items-center gap-2 text-brand mb-2">
								<Banknote className="h-5 w-5" />
								<span className="text-xs font-bold uppercase tracking-wider">Manual Settlement</span>
							</div>

							<h3 className="text-lg font-bold text-ink">
								Record Manual Refund
							</h3>
							<p className="text-xs text-ink/60 mt-1">
								Order #{manualRefundModal.order._id.toString().slice(-8).toUpperCase()} • Amount: <strong className="text-ink">₹{manualRefundModal.order.totalAmount}</strong>
							</p>

							<form onSubmit={handleSaveManualRefund} className="mt-5 space-y-4">
								<div>
									<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
										Payment Reference / UTR / Note
									</label>
									<textarea
										required
										rows="3"
										value={manualRefundModal.notes}
										onChange={(e) =>
											setManualRefundModal({ ...manualRefundModal, notes: e.target.value })
										}
										placeholder="e.g. Refunded ₹999 via Google Pay / UPI UTR #123456789012"
										className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink placeholder:text-ink/40 focus:outline-none focus:border-brand"
									/>
								</div>

								<div className="flex items-center justify-end gap-2 pt-2">
									<button
										type="button"
										onClick={() =>
											setManualRefundModal({ isOpen: false, order: null, notes: "" })
										}
										className="rounded-xl border border-ink/15 px-4 py-2 text-xs font-semibold text-ink hover:bg-ink/5 cursor-pointer"
									>
										Cancel
									</button>
									<button
										type="submit"
										disabled={actionLoading}
										className="rounded-xl bg-ink px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand disabled:opacity-50 cursor-pointer shadow-xs"
									>
										{actionLoading ? "Saving..." : "Confirm Settlement"}
									</button>
								</div>
							</form>
						</div>
					</div>
				)}
				{/* MODAL 5: CREATE / EDIT COUPON */}
				{couponModal.isOpen && (
					<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
						<div className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
							<button
								type="button"
								onClick={() =>
									setCouponModal({
										isOpen: false,
										mode: "create",
										data: null,
									})
								}
								className="absolute right-5 top-5 p-2 rounded-full hover:bg-ink/5 text-ink/60 hover:text-ink cursor-pointer"
							>
								<X className="h-5 w-5" />
							</button>

							<div className="border-b border-ink/10 pb-4 mb-5">
								<div className="flex items-center gap-2 text-brand">
									<Tag className="h-4 w-4" />
									<span className="text-[10px] font-bold uppercase tracking-widest">
										Dispensary Promotion Engine
									</span>
								</div>
								<h2 className="text-xl font-bold text-ink mt-1">
									{couponModal.mode === "create"
										? "Create New Coupon"
										: `Edit Coupon: ${couponForm.code}`}
								</h2>
								<p className="text-xs text-ink/60 mt-0.5">
									Configure promotional codes, percentage
									discounts, flat price cuts, or nationwide free
									shipping.
								</p>
							</div>

							<form onSubmit={handleSaveCoupon} className="space-y-4">
								<div>
									<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
										Coupon Code *
									</label>
									<input
										type="text"
										required
										value={couponForm.code}
										onChange={(e) =>
											setCouponForm({
												...couponForm,
												code: e.target.value
													.toUpperCase()
													.replace(/\s+/g, ""),
											})
										}
										placeholder="e.g. FREESHIP, AYURVEDA20"
										className="w-full rounded-xl border border-ink/20 p-3 text-xs uppercase font-mono font-bold text-ink focus:outline-none focus:border-brand"
									/>
									<span className="text-[10px] text-ink/40 mt-1 block">
										Code will be automatically converted to uppercase
										without spaces.
									</span>
								</div>

								<div>
									<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
										Description / Purpose
									</label>
									<input
										type="text"
										value={couponForm.description}
										onChange={(e) =>
											setCouponForm({
												...couponForm,
												description: e.target.value,
											})
										}
										placeholder="e.g. Complimentary standard shipping on all dispensary orders"
										className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink focus:outline-none focus:border-brand"
									/>
								</div>

								<div>
									<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
										Discount Type *
									</label>
									<div className="grid grid-cols-3 gap-2">
										{[
											{
												id: "percentage",
												label: "Percentage (%)",
												icon: Percent,
											},
											{
												id: "fixed",
												label: "Fixed (₹)",
												icon: DollarSign,
											},
											{
												id: "free_shipping",
												label: "Free Shipping",
												icon: Truck,
											},
										].map((t) => {
											const Icon = t.icon;
											const isSelected = couponForm.type === t.id;
											return (
												<button
													key={t.id}
													type="button"
													onClick={() =>
														setCouponForm({
															...couponForm,
															type: t.id,
															value:
																t.id === "free_shipping"
																	? 99
																	: couponForm.value,
														})
													}
													className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
														isSelected
															? "border-brand bg-brand/5 text-brand font-bold shadow-xs"
															: "border-ink/15 text-ink/70 hover:border-ink/30"
													}`}
												>
													<Icon className="h-4 w-4 mb-1" />
													<span className="text-[11px]">
														{t.label}
													</span>
												</button>
											);
										})}
									</div>
								</div>

								{couponForm.type !== "free_shipping" && (
									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
											{couponForm.type === "percentage"
												? "Discount Percentage (%) *"
												: "Discount Amount (₹) *"}
										</label>
										<input
											type="number"
											required
											min="0"
											max={
												couponForm.type === "percentage"
													? "100"
													: undefined
											}
											value={couponForm.value}
											onChange={(e) =>
												setCouponForm({
													...couponForm,
													value: e.target.value,
												})
											}
											placeholder={
												couponForm.type === "percentage"
													? "15"
													: "100"
											}
											className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink focus:outline-none focus:border-brand"
										/>
									</div>
								)}

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
											Min Order Amount (₹)
										</label>
										<input
											type="number"
											min="0"
											value={couponForm.minOrderAmount}
											onChange={(e) =>
												setCouponForm({
													...couponForm,
													minOrderAmount: e.target.value,
												})
											}
											placeholder="0"
											className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink focus:outline-none focus:border-brand"
										/>
									</div>

									{couponForm.type === "percentage" ? (
										<div>
											<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
												Max Discount Cap (₹)
											</label>
											<input
												type="number"
												min="0"
												value={couponForm.maxDiscount}
												onChange={(e) =>
													setCouponForm({
														...couponForm,
														maxDiscount: e.target.value,
													})
												}
												placeholder="e.g. 500 (optional)"
												className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink focus:outline-none focus:border-brand"
											/>
										</div>
									) : (
										<div>
											<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
												Total Usage Limit
											</label>
											<input
												type="number"
												min="1"
												value={couponForm.usageLimit}
												onChange={(e) =>
													setCouponForm({
														...couponForm,
														usageLimit: e.target.value,
													})
												}
												placeholder="Leave empty for unlimited"
												className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink focus:outline-none focus:border-brand"
											/>
										</div>
									)}
								</div>

								<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
											Expiry Date
										</label>
										<input
											type="date"
											value={couponForm.expiryDate}
											onChange={(e) =>
												setCouponForm({
													...couponForm,
													expiryDate: e.target.value,
												})
											}
											className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink focus:outline-none focus:border-brand"
										/>
									</div>

									<div>
										<label className="block text-xs font-bold uppercase tracking-wider text-ink mb-1.5">
											Status
										</label>
										<select
											value={couponForm.status}
											onChange={(e) =>
												setCouponForm({
													...couponForm,
													status: e.target.value,
												})
											}
											className="w-full rounded-xl border border-ink/20 p-3 text-xs text-ink focus:outline-none focus:border-brand bg-white cursor-pointer"
										>
											<option value="active">
												Active (Available for checkout)
											</option>
											<option value="inactive">
												Inactive (Disabled)
											</option>
										</select>
									</div>
								</div>

								<div className="flex items-center justify-end gap-3 pt-4 border-t border-ink/10">
									<button
										type="button"
										onClick={() =>
											setCouponModal({
												isOpen: false,
												mode: "create",
												data: null,
											})
										}
										className="rounded-xl border border-ink/15 px-4 py-2.5 text-xs font-semibold text-ink hover:bg-ink/5 cursor-pointer"
									>
										Cancel
									</button>
									<button
										type="submit"
										disabled={couponSaving}
										className="flex items-center gap-1.5 rounded-xl bg-ink px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs hover:bg-brand disabled:opacity-50 cursor-pointer"
									>
										{couponSaving ? (
											<RefreshCw className="h-3.5 w-3.5 animate-spin" />
										) : (
											<Check className="h-3.5 w-3.5" />
										)}
										<span>
											{couponModal.mode === "create"
												? "Create Coupon"
												: "Save Changes"}
										</span>
									</button>
								</div>
							</form>
						</div>
					</div>
				)}
				{blogModal.isOpen && (
					<div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
						<div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
							<button
								type="button"
								onClick={() => setBlogModal({ isOpen: false, mode: "create", data: null })}
								className="absolute right-5 top-5 rounded-full p-2 text-ink/60 hover:bg-ink/5"
								aria-label="Close blog editor"
							>
								<X className="h-5 w-5" />
							</button>
							<div className="mb-6 border-b border-ink/10 pb-4">
								<div className="flex items-center gap-2 text-brand">
									<FileText className="h-4 w-4" />
									<span className="text-[10px] font-bold uppercase tracking-widest">Blog editor</span>
								</div>
								<h2 className="mt-1 text-xl font-bold text-ink">
									{blogModal.mode === "create" ? "Create blog post" : "Edit blog post"}
								</h2>
							</div>
							<form onSubmit={handleSaveBlog} className="space-y-4">
								<div className="grid gap-4 sm:grid-cols-2">
									<label className="block text-xs font-bold text-ink">
										Title
										<input required minLength={3} value={blogForm.title} onChange={(event) => setBlogForm({ ...blogForm, title: event.target.value })} className="mt-1.5 w-full rounded-xl border border-ink/15 p-3 font-normal" placeholder="A new story title" />
									</label>
									<label className="block text-xs font-bold text-ink">
										URL slug
										<input value={blogForm.slug} onChange={(event) => setBlogForm({ ...blogForm, slug: event.target.value })} className="mt-1.5 w-full rounded-xl border border-ink/15 p-3 font-normal" placeholder="Generated from title if empty" />
									</label>
								</div>
								<label className="block text-xs font-bold text-ink">
									Excerpt
									<textarea rows={2} value={blogForm.excerpt} onChange={(event) => setBlogForm({ ...blogForm, excerpt: event.target.value })} className="mt-1.5 w-full rounded-xl border border-ink/15 p-3 font-normal" placeholder="A short summary shown on the blog listing" />
								</label>
								<div className="rounded-2xl border border-dashed border-ink/20 p-4">
									<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
										<div className="h-24 w-full overflow-hidden rounded-xl bg-ink/5 sm:w-36">
											{blogForm.featuredImage && <img src={blogForm.featuredImage} alt="Featured image preview" className="h-full w-full object-cover" />}
										</div>
										<div className="flex-1">
											<p className="text-xs font-bold text-ink">Featured image</p>
											<p className="mt-1 text-[11px] text-ink/50">Upload to UploadThing or paste an image URL.</p>
											<div className="mt-3 flex flex-wrap items-center gap-3">
												<label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white hover:bg-brand">
													{blogImageUploading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
													{blogImageUploading ? "Uploading..." : "Upload image"}
													<input type="file" accept="image/*" disabled={blogImageUploading} onChange={handleBlogImageUpload} className="hidden" />
												</label>
												{blogForm.featuredImage && <button type="button" onClick={() => setBlogForm({ ...blogForm, featuredImage: "" })} className="text-xs font-semibold text-red-600 hover:underline">Remove image</button>}
											</div>
											<input type="url" value={blogForm.featuredImage} onChange={(event) => setBlogForm({ ...blogForm, featuredImage: event.target.value })} className="mt-3 w-full rounded-lg border border-ink/15 p-2 text-xs font-normal" placeholder="https://..." />
											{uploadError && <p role="alert" className="mt-2 text-xs text-red-600">{uploadError}</p>}
										</div>
									</div>
								</div>
								<label className="block text-xs font-bold text-ink">
									Article content
									<textarea required rows={10} value={blogForm.content} onChange={(event) => setBlogForm({ ...blogForm, content: event.target.value })} className="mt-1.5 w-full rounded-xl border border-ink/15 p-3 font-normal leading-relaxed" placeholder="Write the full article here..." />
								</label>
								<div className="grid gap-4 sm:grid-cols-3">
									<label className="block text-xs font-bold text-ink">
										Status
										<select value={blogForm.status} onChange={(event) => setBlogForm({ ...blogForm, status: event.target.value })} className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white p-3 font-normal">
											<option value="draft">Draft</option>
											<option value="published">Published</option>
										</select>
									</label>
									<label className="block text-xs font-bold text-ink sm:col-span-2">
										SEO title
										<input value={blogForm.seoTitle} onChange={(event) => setBlogForm({ ...blogForm, seoTitle: event.target.value })} className="mt-1.5 w-full rounded-xl border border-ink/15 p-3 font-normal" />
									</label>
								</div>
								<label className="block text-xs font-bold text-ink">
									SEO description
									<textarea rows={2} value={blogForm.seoDescription} onChange={(event) => setBlogForm({ ...blogForm, seoDescription: event.target.value })} className="mt-1.5 w-full rounded-xl border border-ink/15 p-3 font-normal" />
								</label>
								<div className="flex justify-end gap-3 border-t border-ink/10 pt-4">
									<button type="button" onClick={() => setBlogModal({ isOpen: false, mode: "create", data: null })} className="rounded-xl border border-ink/15 px-4 py-2.5 text-xs font-semibold text-ink">Cancel</button>
									<button type="submit" disabled={blogSaving || blogImageUploading} className="rounded-xl bg-brand px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-brand-dark disabled:opacity-50">{blogSaving ? "Saving..." : blogModal.mode === "create" ? "Create post" : "Save changes"}</button>
								</div>
							</form>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
