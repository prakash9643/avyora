import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { 
	Star, 
	Check, 
	ShoppingBag, 
	ArrowRight, 
	ShieldCheck, 
	Truck, 
	Sparkles, 
	Leaf, 
	Clock, 
	Award, 
	ChevronDown, 
	CheckCircle2, 
	Stethoscope,
	HelpCircle,
	AlertTriangle,
	Info,
	ShieldAlert
} from "lucide-react";
import { formatSpec } from "../../data/products";
import { normalizeProduct, useProducts } from "../../context/ProductContext";
import { useCart } from "../../context/useCart";
import { formatCurrency } from "../../utils/formatCurrency";
import { productService } from "../../services/shopify/productService";

function getVariantForPack(product, packCount) {
	const availableVariants = (product?.variants || []).filter(
		(variant) => variant.availableForSale,
	);
	const packPattern =
		packCount === 1
			? /(?:pack\s*(?:of)?\s*1|1\s*(?:pack|bottles?|count)|single)/i
			: new RegExp(
					`(?:pack\\s*(?:of)?\\s*${packCount}|${packCount}\\s*(?:pack|bottles?|count)|quantity\\s*[:=]\\s*${packCount})`,
					"i",
				);
	const getLabel = (variant) =>
		`${variant.title} ${(variant.selectedOptions || [])
			.map((option) => `${option.name} ${option.value}`)
			.join(" ")}`;
	const matchedVariant = availableVariants.find((variant) =>
		packPattern.test(getLabel(variant)),
	);
	if (matchedVariant) return matchedVariant;
	if (
		packCount === 1 &&
		availableVariants.length === 1 &&
		!/((pack\s*(of)?\s*[23])|([23]\s*(pack|bottles?|count)))/i.test(
			getLabel(availableVariants[0]),
		)
	) {
		return availableVariants[0];
	}
	return null;
}

function getDiscountPercent(variant) {
	if (!variant?.compareAtPrice || variant.compareAtPrice <= variant.price) return 0;
	return Math.round(
		((variant.compareAtPrice - variant.price) / variant.compareAtPrice) * 100,
	);
}

// Custom herbs database per product for rich ingredient spotlight
const HERBAL_SPOTLIGHTS = {
	"avyora-gluvora-db-plus-1000ml": [
		{
			name: "Gudmar",
			latin: "Gymnema sylvestre",
			part: "Leaf (250 mg Powder)",
			role: "Known in Ayurveda as the 'Sugar Destroyer', featuring gymnemic acids that balance sweet taste sensitivity and metabolic Agni.",
		},
		{
			name: "Giloy",
			latin: "Tinospora cordifolia",
			part: "Stem (480 mg Powder)",
			role: "Premier Rasayana herb (Amrita) renowned for cellular immunity, metabolic detoxification, and sustained physiological vitality.",
		},
		{
			name: "Jamun",
			latin: "Syzygium cumini",
			part: "Seed (800 mg Powder)",
			role: "Standardized seed powder rich in jamboline and anthocyanins that support balanced glycogen metabolism in tissues.",
		},
		{
			name: "Karela",
			latin: "Momordica charantia",
			part: "Fruit (400 mg Powder)",
			role: "Bitter gourd fruit rich in polypeptide-p and charantin that support balanced cellular glucose uptake naturally.",
		},
		{
			name: "Dana Methi",
			latin: "Trigonella foenum",
			part: "Seeds (240 mg Powder)",
			role: "Fenugreek seed powder providing soluble dietary fibers (galactomannan) that support smooth carbohydrate assimilation.",
		},
		{
			name: "Paneer Phool",
			latin: "Withania coagulans",
			part: "Fruit (100 mg Powder)",
			role: "Classical Indian Rennet berry revered in Ayurvedic tradition for beta-cell rejuvenation and balanced glucose utilization.",
		},
		{
			name: "Vijaysar",
			latin: "Pterocarpus marsupium",
			part: "Heartwood (100 mg Powder)",
			role: "Sushruta Samhita heartwood botanical renowned for pancreatic health, microvascular tone, and metabolic longevity.",
		},
		{
			name: "Neem",
			latin: "Azadirachta indica",
			part: "Leaves (300 mg Powder)",
			role: "Sacred bitter leaf extract providing systemic cooling, healthy liver detoxification, and natural blood purification.",
		},
	],
	"avyora-hrt-plus-1000ml": [
		{
			name: "Arjun",
			latin: "Terminalia arjuna",
			part: "Stem Bark (600 mg)",
			role: "Classical cardio-protective botanical enriched with natural arjunic acid to support healthy arterial tone and cardiovascular resilience.",
		},
		{
			name: "Lahsun",
			latin: "Allium sativum",
			part: "Bulb (200 ml Fresh Juice)",
			role: "Fresh garlic juice renowned in classical Ayurveda to nurture healthy circulation and maintain balanced lipid metabolism.",
		},
		{
			name: "Adrak",
			latin: "Zingiber officinale",
			part: "Rhizomes (100 mg Swarasa)",
			role: "Fresh ginger juice (Swarasa) that kindles digestive Agni, clears vascular pathways, and promotes smooth circulation.",
		},
		{
			name: "Noni",
			latin: "Morinda citrifolia",
			part: "Fruit (120 mg Liquid)",
			role: "Nutrient-dense tropical botanical providing potent natural antioxidants to support cellular vitality and systemic balance.",
		},
		{
			name: "Nimbu",
			latin: "Citrus limon",
			part: "Fruit (50 mg Swarasa)",
			role: "Fresh lemon juice rich in bio-flavonoids and vitamin C, aiding arterial elasticity and physiological cleansing.",
		},
		{
			name: "Honey",
			latin: "Apidae",
			part: "Whole (100 mg Liquid)",
			role: "Pure natural Yogavahi carrier that enhances tissue penetration and assimilation of active herbal constituents.",
		},
		{
			name: "Punarnava",
			latin: "Boerhaavia diffusa",
			part: "Root (100 mg Extract)",
			role: "Celebrated Rasayana botanical that supports healthy microvascular flow, fluid balance, and natural detoxification.",
		},
		{
			name: "Taj",
			latin: "Cinnamomum cassia",
			part: "Bark (5 ml Oil)",
			role: "Warming aromatic bark oil that supports vascular vitality, arterial calm, and pleasant herbal palatability.",
		},
	],
	"avyora-ibgs-plus-1000ml": [
		{
			name: "Bilva",
			latin: "Aegle marmelos",
			part: "Leaves (350 mg Powder)",
			role: "Sacred Bael leaf botanical revered in classical Ayurveda to tone the intestinal mucosa, soothe internal heat, and maintain gut lining integrity.",
		},
		{
			name: "Jeera",
			latin: "Cuminum cyminum",
			part: "Seeds (200 mg Powder)",
			role: "Premier Deepana-Pachana seed spice that kindles digestive fire (Agni), reduces fermentation, and eases post-meal abdominal tension.",
		},
		{
			name: "Nagar Motha",
			latin: "Cyperus scariosus",
			part: "Root (150 mg Powder)",
			role: "Aromatic Mustaka root known for soothing gut irritability, balancing liquid absorption in the colon, and relieving abdominal heaviness.",
		},
		{
			name: "Soonth",
			latin: "Zingiber officinale",
			part: "Dried Rhizomes (50 mg Powder)",
			role: "Dried ginger rhizome that balances Vata-Kapha, stimulates healthy enzyme secretion, and alleviates spasmodic gut discomfort.",
		},
		{
			name: "Hing",
			latin: "Ferula narthex",
			part: "Resin (50 mg Powder)",
			role: "Classical carminative botanical resin renowned for clearing trapped gas, calming colicky distress, and easing smooth digestive muscles.",
		},
		{
			name: "Kutaj",
			latin: "Holarrhena antidysenterica",
			part: "Seed (50 mg Powder)",
			role: "Renowned classical botanical seed celebrated across millennia of Ayurveda for regulating healthy bowel frequency and firm stool consistency.",
		},
	],
	"avyora-livo-de-plus-1000ml": [
		{
			name: "Bhui Amla",
			latin: "Phyllanthus fraternus",
			part: "Whole Plant (100 mg Powder)",
			role: "Celebrated Bhumyamalaki recognized in classical texts as a premier hepatoprotective botanical that clears excess Pitta and protects liver parenchymal tissues.",
		},
		{
			name: "Punarnava",
			latin: "Boerhaavia diffusa",
			part: "Rhizomes (100 mg Powder)",
			role: "Premier Rasayana botanical that supports natural hepatic microvascular drainage, metabolic fluid renewal, and cellular rejuvenation.",
		},
		{
			name: "Bhringraj",
			latin: "Eclipta alba",
			part: "Whole Plant (100 mg Powder)",
			role: "Revered Rasayana herb renowned for pacifying fiery Pitta dosha, cooling internal metabolic heat, and nurturing smooth bile flow.",
		},
		{
			name: "Kutki",
			latin: "Picrorhiza kurroa",
			part: "Rhizomes (60 mg Powder)",
			role: "Prized Himalayan bitter root containing kutkin that stimulates gallbladder secretion, clears metabolic sluggishness, and detoxifies hepatic pathways.",
		},
		{
			name: "Giloy",
			latin: "Tinospora cordifolia",
			part: "Stem (30 mg Powder)",
			role: "Sacred Rasayana (Amrita) providing deep cellular immunity, antioxidant defense, and sustained physiological detox support.",
		},
		{
			name: "Manjistha",
			latin: "Rubia cordifolia",
			part: "Stem (30 mg Powder)",
			role: "Revered classical blood purifier (Raktashodhaka) supporting microcirculatory clearance, skin clarity, and natural cellular detoxification.",
		},
		{
			name: "Chirayta",
			latin: "Swertia chirata",
			part: "Whole Plant (40 mg Powder)",
			role: "Intensely bitter botanical tonic that kindles digestive Agni, balances Kapha-Pitta, and aids natural hepatic cleansing.",
		},
		{
			name: "Arogya Vardhini Vati",
			latin: "Classical Ayurvedic Medicine",
			part: "Whole (50 mg Powder)",
			role: "Time-tested classical Ayurvedic preparation formulated to enhance overall metabolic vitality, balance all three doshas, and promote liver-gut harmony.",
		},
	],
	"avyora-calmiva-plus-30ml": [
		{
			name: "Brahmi",
			latin: "Bacopa monnieri",
			part: "Whole Plant (500 mg)",
			role: "Revered Medhya Rasayana botanical traditionally used to support cognitive clarity, memory, and daytime serenity.",
		},
		{
			name: "Shankhpushpi",
			latin: "Convolvulus pluricaulis",
			part: "Root (500 mg)",
			role: "Classical cooling botanical that tranquilizes mental tension, quietens restlessness, and balances emotional equilibrium.",
		},
		{
			name: "Mandukaparni",
			latin: "Centella asiatica",
			part: "Rhizome (400 mg)",
			role: "Beloved Gotu Kola herb known in Ayurveda to rejuvenate brain cells and nurture balanced microvascular flow.",
		},
		{
			name: "Arni",
			latin: "Clerodendrum phlomidis",
			part: "Root (300 mg)",
			role: "Sacred Dashmoola constituent herb traditionally employed to ground bodily Vata and alleviate nervous irritability.",
		},
		{
			name: "Vacha",
			latin: "Acorus calamus",
			part: "Root (500 mg)",
			role: "Aromatic penetrating root herb renowned for sharpening speech, sensory perception, and clearing cognitive dullness.",
		},
		{
			name: "Bala",
			latin: "Sida cordifolia",
			part: "Roots (500 mg)",
			role: "Nourishing strength-giving (Balya) root that reinforces physiological resilience and nervous vitality.",
		},
		{
			name: "Ashwagandha",
			latin: "Withania somnifera",
			part: "Root (400 mg)",
			role: "Premier adaptogen supporting balanced adrenal response, stress resistance, and deep emotional grounding.",
		},
		{
			name: "Tulsi",
			latin: "Ocimum sanctum",
			part: "Whole Plant (200 mg)",
			role: "Sacred Holy Basil providing cellular antioxidant defense and uplifting heart-centered tranquility.",
		},
	],
	"avyora-sernex-plus-800mg": [
		{
			name: "Sarpagandha",
			latin: "Rauvolfia serpentina",
			part: "Root (50 mg Extract)",
			role: "Classical Ayurvedic botanical traditionally utilized to pacify hyperactive Prana Vata, ease internal restlessness, and encourage natural composure.",
		},
		{
			name: "Jatamansi",
			latin: "Nardostachys jatamansi",
			part: "Rhizome (100 mg Extract)",
			role: "Sacred Himalayan rhizome celebrated for calming erratic nervous tension, relieving nighttime mental chatter, and facilitating deep relaxation.",
		},
		{
			name: "Brahmi",
			latin: "Bacopa monnieri",
			part: "Whole Plant (100 mg Extract)",
			role: "Premier Medhya Rasayana botanical that rejuvenates cognitive faculties while offering cooling emotional tranquility.",
		},
		{
			name: "Shankhpushpi",
			latin: "Convolvulus pluricaulis",
			part: "Flower (100 mg Extract)",
			role: "Renowned cooling botanical that soothes psychic tension, quiets overactive thoughts, and balances daytime emotional composure.",
		},
		{
			name: "Ashwagandha",
			latin: "Withania somnifera",
			part: "Root (100 mg Extract)",
			role: "Celebrated adaptogen that modulates physiological stress, supports healthy adrenal recovery, and restores deep restorative energy.",
		},
		{
			name: "Yashti",
			latin: "Glycyrrhiza glabra",
			part: "Root (100 mg Extract)",
			role: "Classical nourishing root extract that pacifies Vata-Pitta, soothes nerves, and harmonizes multi-herb synergy.",
		},
		{
			name: "Tulsi",
			latin: "Ocimum sanctum",
			part: "Whole Plant (100 mg Extract)",
			role: "Sacred Holy Basil that imparts cellular antioxidant protection, dispels nervous heaviness, and elevates inner calm.",
		},
		{
			name: "Amla",
			latin: "Emblica officinale",
			part: "Fruit (100 mg Extract)",
			role: "Potent Rasayana fruit rich in natural bio-antioxidants to support tissue rejuvenation, metabolic longevity, and systemic vitality.",
		},
	],
	"avyora-herlina-plus-800mg": [
		{
			name: "Shatavari",
			latin: "Asparagus racemosus",
			part: "Root (200 mg Extract)",
			role: "Revered queen of Ayurvedic herbs traditionally celebrated for nurturing feminine vitality, reproductive tissue nourishment, and hormonal equilibrium.",
		},
		{
			name: "Ashok",
			latin: "Saraca asoca",
			part: "Bark (60 mg Powder)",
			role: "Sacred classical tree bark renowned across centuries of Ayurveda for toning reproductive pathways and supporting natural cyclical rhythm.",
		},
		{
			name: "Lodhra",
			latin: "Symplocos racemose",
			part: "Bark (65 mg Extract)",
			role: "Traditional astringent botanical extract that balances internal Pitta and Kapha, toning delicate pelvic and reproductive tissues.",
		},
		{
			name: "Brahmi",
			latin: "Centella asiatica",
			part: "Dried Whole Plant (65 mg Extract)",
			role: "Cooling Medhya Rasayana botanical that supports emotional equanimity, peaceful mindset, and natural resilience against daily stress.",
		},
		{
			name: "Ashwagandha",
			latin: "Withania somnifera",
			part: "Roots (50 mg Extract)",
			role: "Premier adaptogenic root providing restorative stamina, adrenal harmony, and sustained non-stimulating physical endurance.",
		},
		{
			name: "Aloe Vera",
			latin: "Aloe barbadensis",
			part: "Leaves (70 mg Extract)",
			role: "Cooling Kumari leaf extract revered for soothing digestive fire, cellular hydration, and healthy radiant skin tone.",
		},
		{
			name: "Noni",
			latin: "Morinda citrifolia",
			part: "Fruit (100 mg Extract)",
			role: "Antioxidant-dense botanical extract providing essential phytonutrients to support cellular defense and whole-body vitality.",
		},
		{
			name: "Anar",
			latin: "Punica granatum",
			part: "Fruit (65 mg Extract)",
			role: "Sacred pomegranate fruit extract rich in protective bioflavonoids to support healthy blood tissue (Rakta Dhatu) and vascular vigor.",
		},
	],
	"avyora-bowlease-plus-800mg": [
		{
			name: "Sanay",
			latin: "Cassia angustifolia",
			part: "Pods & Leaves (300 mg Extract)",
			role: "Standardized extract recognized in classical Ayurveda for natural bowel motility, colon peristalsis, and smooth nocturnal regularity.",
		},
		{
			name: "Kalmegh",
			latin: "Andrographis paniculata",
			part: "Tuberous Stem (50 mg Extract)",
			role: "Revered 'King of Bitters' extract that supports digestive fire (Agni), liver metabolism, and gut detoxification.",
		},
		{
			name: "Jeera",
			latin: "Cuminum cyminum",
			part: "Seeds (50 mg Extract)",
			role: "Classical carminative seed extract that alleviates bloating, trapped gas, and heavy post-meal digestive tension.",
		},
		{
			name: "Bhringraj",
			latin: "Eclipta alba",
			part: "Flower (50 mg Extract)",
			role: "Revered Rasayana botanical known to soothe internal heat, pacify Pitta dosha, and support metabolic equilibrium.",
		},
		{
			name: "Mulethi",
			latin: "Glycyrrhiza glabra",
			part: "Root (50 mg Extract)",
			role: "Sweet, nourishing root extract that coats and shields delicate gastrointestinal and intestinal mucosal linings.",
		},
		{
			name: "Mishri",
			latin: "Composite Sugar",
			part: "Whole Powder (300 mg)",
			role: "Traditional cooling Ayurvedic vehicle (Anupana) harmonizing herbal bitterness for smooth, gentle assimilation.",
		},
	],
	"avyora-bowlease-plus": [
		{
			name: "Sanay",
			latin: "Cassia angustifolia",
			part: "Pods & Leaves (300 mg Extract)",
			role: "Standardized extract recognized in classical Ayurveda for natural bowel motility, colon peristalsis, and smooth nocturnal regularity.",
		},
		{
			name: "Kalmegh",
			latin: "Andrographis paniculata",
			part: "Tuberous Stem (50 mg Extract)",
			role: "Revered 'King of Bitters' extract that supports digestive fire (Agni), liver metabolism, and gut detoxification.",
		},
		{
			name: "Jeera",
			latin: "Cuminum cyminum",
			part: "Seeds (50 mg Extract)",
			role: "Classical carminative seed extract that alleviates bloating, trapped gas, and heavy post-meal digestive tension.",
		},
		{
			name: "Bhringraj",
			latin: "Eclipta alba",
			part: "Flower (50 mg Extract)",
			role: "Revered Rasayana botanical known to soothe internal heat, pacify Pitta dosha, and support metabolic equilibrium.",
		},
		{
			name: "Mulethi",
			latin: "Glycyrrhiza glabra",
			part: "Root (50 mg Extract)",
			role: "Sweet, nourishing root extract that coats and shields delicate gastrointestinal and intestinal mucosal linings.",
		},
		{
			name: "Mishri",
			latin: "Composite Sugar",
			part: "Whole Powder (300 mg)",
			role: "Traditional cooling Ayurvedic vehicle (Anupana) harmonizing herbal bitterness for smooth, gentle assimilation.",
		},
	],
	"default": [
		{
			name: "Standardized Botanical Extracts",
			latin: "Vedic Pharmacopoeia Grade",
			part: "Whole Plant Matrix",
			role: "Extracted via aqueous decoctions to preserve heat-sensitive phyto-actives and bio-availability.",
		},
		{
			name: "Triphala Decoction",
			latin: "Emblica + Terminalia Complex",
			part: "Pericarp",
			role: "Enhances nutrient assimilation (Agni) while eliminating cellular metabolic debris (Ama).",
		},
		{
			name: "Bio-Enhancers (Trikatu)",
			latin: "Piper Nigrum & Longum",
			part: "Micronized Spice",
			role: "Improves mucosal permeability for peak cellular delivery of active medicinal herbs.",
		},
	]
};

// Customer Reviews Mock
const CUSTOMER_REVIEWS = [
	{
		id: 1,
		author: "Dr. Anand Mehra, MD",
		location: "Mumbai",
		rating: 5,
		date: "March 2026",
		title: "Exceptional purity and authentic extraction",
		body: "The absence of artificial sweeteners and the density of pure bitter herbal actives speaks directly to authentic Ayurvedic pharmacopoeia standards.",
	},
	{
		id: 2,
		author: "Pooja Sundaram",
		location: "Bengaluru",
		rating: 5,
		date: "February 2026",
		title: "Remarkable difference after 3 weeks",
		body: "Unlike typical commercial juices diluted with excess water and sugar, Avyora is authentic and grounding. Morning energy feels noticeably steadier.",
	},
	{
		id: 3,
		author: "Vikramaditya Chauhan",
		location: "Jaipur",
		rating: 5,
		date: "February 2026",
		title: "Pack of 2 was the best decision",
		body: "Used consistently for 45 days. Blood panels returned much more balanced. Securely delivered in eco-conscious packaging.",
	},
];

export default function ProductDetailPage() {
	const { productId } = useParams();
	const navigate = useNavigate();
	const {
		addToCart,
		updateQuantity,
		getProductCartQuantity,
		getProductCartLineId,
		setIsCartOpen,
		isUpdating,
		cartError,
	} = useCart();
	const { getProduct, loading: productsLoading } = useProducts();

	const product = getProduct(productId);
	const [complementaryState, setComplementaryState] = useState({
		productId: null,
		products: [],
		loading: false,
		error: false,
	});
	const activeComplementaryState =
		complementaryState.productId === product?.shopifyId
			? complementaryState
			: null;
	const complementaryLoading =
		Boolean(product?.shopifyId) &&
		(!activeComplementaryState || activeComplementaryState.loading);

	// Interaction States
	const [quantity, setQuantity] = useState(1);
	const [selectedPack, setSelectedPack] = useState("single"); // single | twin | transformation
	const [selectedOptionValues, setSelectedOptionValues] = useState({});
	const [activeImageIndex, setActiveImageIndex] = useState(0);
	const [pincode, setPincode] = useState("");
	const [pincodeStatus, setPincodeStatus] = useState(null);
	const [addedToast, setAddedToast] = useState(false);
	const [openFaq, setOpenFaq] = useState(null);
	const selectedPackCount =
		selectedPack === "twin" ? 2 : selectedPack === "transformation" ? 3 : 1;
	const availableDefaultVariant =
		product?.variants?.find((variant) => variant.availableForSale) ||
		product?.variants?.[0];
	const variantOptions = (product?.options || []).map((option) => ({
		...option,
		optionValues:
			option.optionValues?.length
				? option.optionValues
				: [
						...new Set(
							(product?.variants || []).flatMap((variant) =>
								(variant.selectedOptions || [])
									.filter((selected) => selected.name === option.name)
									.map((selected) => selected.value),
							),
						),
					].map((name) => ({ name })),
	}));
	const hasVariantOptions = variantOptions.some(
		(option) => option.optionValues.length > 1,
	);
	const resolvedOptionValues = Object.fromEntries(
		variantOptions.map((option) => [
			option.name,
			selectedOptionValues[option.name] ??
				availableDefaultVariant?.selectedOptions?.find(
					(selected) => selected.name === option.name,
				)?.value,
		]),
	);
	const selectedVariant = hasVariantOptions
		? product?.variants?.find((variant) =>
				(variant.selectedOptions || []).every(
					(option) => resolvedOptionValues[option.name] === option.value,
				),
			) || null
		: getVariantForPack(product, selectedPackCount);
	const handleOptionValueChange = (optionName, optionValue) => {
		const matchingVariants = (product?.variants || []).filter((variant) =>
			variant.selectedOptions?.some(
				(option) => option.name === optionName && option.value === optionValue,
			),
		);
		if (!matchingVariants.length) return;

		const nextValues = { ...resolvedOptionValues, [optionName]: optionValue };
		for (const option of variantOptions) {
			if (option.name === optionName) continue;
			const currentValue = nextValues[option.name];
			if (
				!matchingVariants.some((variant) =>
					variant.selectedOptions?.some(
						(selected) =>
							selected.name === option.name &&
							selected.value === currentValue,
					),
				)
			) {
				nextValues[option.name] = matchingVariants[0].selectedOptions?.find(
					(selected) => selected.name === option.name,
				)?.value;
			}
		}
		setSelectedOptionValues(nextValues);
	};
	const singleVariant = getVariantForPack(product, 1);
	const twinVariant = getVariantForPack(product, 2);
	const tripleVariant = getVariantForPack(product, 3);
	const inCartQty = product && selectedVariant
		? getProductCartQuantity(product, selectedVariant.id)
		: 0;
	const inCartLineId = product && selectedVariant
		? getProductCartLineId(product, selectedVariant.id)
		: null;
	const isInCart = inCartQty > 0;

	// Scroll to top on id change and sync SEO metadata
	useEffect(() => {
		window.scrollTo(0, 0);
		setActiveImageIndex(0);
		setSelectedPack("single");
		setPincodeStatus(null);
		setOpenFaq(null);

		if (product) {
			document.title = product.seoTitle || `${product.name} | Avyora`;
			let metaDesc = document.querySelector('meta[name="description"]');
			if (!metaDesc) {
				metaDesc = document.createElement("meta");
				metaDesc.name = "description";
				document.head.appendChild(metaDesc);
			}
			metaDesc.content = product.seoDescription || product.description || "";
		}
	}, [productId, product]);

	// Sync quantity state with in-cart quantity whenever product or inCartQty updates
	useEffect(() => {
		if (isInCart) {
			setQuantity(inCartQty);
		} else {
			setQuantity(1);
		}
	}, [productId, inCartQty, isInCart]);

	useEffect(() => {
		if (!product?.shopifyId) {
			return undefined;
		}

		let cancelled = false;
		const currentProductId = product.shopifyId;
		productService
			.getComplementaryRecommendations(currentProductId)
			.then((recommendations) => {
				if (cancelled) return;
				const recommendedProducts = recommendations
					.map(normalizeProduct)
					.filter(
						(recommendedProduct) =>
							recommendedProduct &&
							recommendedProduct.shopifyId !== currentProductId &&
							recommendedProduct.name?.trim() &&
							recommendedProduct.imageUrl &&
							Number.isFinite(recommendedProduct.price),
					);
				setComplementaryState({
					productId: currentProductId,
					products: recommendedProducts,
					loading: false,
					error: false,
				});
			})
			.catch((error) => {
				if (cancelled) return;
				console.error("Shopify complementary recommendations failed:", error);
				setComplementaryState({
					productId: currentProductId,
					products: [],
					loading: false,
					error: true,
				});
			});

		return () => {
			cancelled = true;
		};
	}, [product?.shopifyId]);

	if (!product && productsLoading) {
		return (
			<div className="min-h-[70vh] bg-white py-24 px-4 flex items-center justify-center">
				<p className="text-xs text-ink/50" role="status">Loading product…</p>
			</div>
		);
	}

	if (!product) {
		return (
			<div className="min-h-[70vh] bg-white py-24 px-4 flex items-center justify-center">
				<div className="text-center max-w-md space-y-4">
					<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
						<Leaf className="h-8 w-8" />
					</div>
					<h2 className="text-xl font-normal text-ink">Remedy Not Found</h2>
					<p className="text-xs text-ink/50">
						The Ayurvedic formulation you requested does not exist or has moved.
					</p>
					<Link
						to="/shop"
						className="inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3 text-xs font-medium uppercase tracking-wider text-white hover:bg-brand transition-colors"
					>
						<span>Explore All Remedies</span>
						<ArrowRight className="h-4 w-4" />
					</Link>
				</div>
			</div>
		);
	}

	const unitPackPrice = selectedVariant?.price ?? 0;
	const unitOriginalPackPrice =
		selectedVariant?.compareAtPrice ?? selectedVariant?.price ?? 0;
	const packDiscountPercent = getDiscountPercent(selectedVariant);

	// Safely resolve product image URLs to valid paths
	const rawImages =
		Array.isArray(product.images) && product.images.length > 0
			? product.images.map((img) =>
					typeof img === "string" ? img : img?.url || ""
				)
			: [product.imageUrl || "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE07Refgbq6JjFaVrX3oynW5YEu1m2cxTgh79k"];

	const galleryImages = rawImages
		.filter(Boolean)
		.map((src) => (src.startsWith("http") || src.startsWith("/") ? src : `/${src}`));

	const targetQty = quantity;
	const isCartMatch = isInCart && targetQty === inCartQty;
	const variantUnavailable = !selectedVariant?.availableForSale;
	const isButtonDisabled = isCartMatch || variantUnavailable || isUpdating;

	const handleAddOrUpdate = async () => {
		let updatedCart;
		if (isInCart) {
			updatedCart = await updateQuantity(inCartLineId, targetQty);
		} else {
			updatedCart = await addToCart(
				product,
				targetQty,
				selectedVariant?.id,
			);
		}
		if (!updatedCart) return;
		setAddedToast(true);
		setTimeout(() => setAddedToast(false), 3000);
	};

	const handleBuyNow = async () => {
		if (!selectedVariant?.availableForSale || isUpdating) return;
		let updatedCart;
		if (isInCart) {
			if (targetQty !== inCartQty) {
				updatedCart = await updateQuantity(inCartLineId, targetQty);
			} else {
				updatedCart = true;
			}
		} else {
			updatedCart = await addToCart(
				product,
				targetQty,
				selectedVariant.id,
			);
		}
		if (!updatedCart) return;
		setIsCartOpen(false);
		navigate("/checkout");
	};

	const handleCheckPincode = (e) => {
		e.preventDefault();
		if (!pincode || pincode.length < 6) {
			setPincodeStatus({ valid: false, msg: "Please enter a valid 6-digit PIN code." });
			return;
		}

		setPincodeStatus({
			valid: true,
			msg: "PIN format looks valid. Confirm delivery rates and available methods in Shopify checkout.",
		});
	};

	const herbs = HERBAL_SPOTLIGHTS[product.id] || HERBAL_SPOTLIGHTS["default"];
	const defaultFaqs = [
		{
			q: `How soon can I expect results from ${product.name}?`,
			a: "Ayurvedic formulations work in harmony with your metabolic rhythm. Most patrons notice improved digestive lightness within 7 to 10 days, while deeper tissue nourishment unfolds over a 45 to 60-day consistent course.",
		},
		{
			q: "Can I take this alongside my existing allopathic prescription?",
			a: "Yes. Avyora formulations are pure herbal extracts. For optimal synergy, keep an interval of 45 to 60 minutes between your botanical remedy and allopathic medicines.",
		},
		{
			q: "Are there any artificial preservatives or added sugars?",
			a: "None. All preparations rely on cold-pressed aqueous extraction, strictly devoid of synthetic colors, refined sugars, or alcohol.",
		},
		{
			q: "What is the shelf life once opened?",
			a: "Once opened, store in a cool, dry place away from direct sunlight (or in the refrigerator for juices) and consume within 30 to 45 days.",
		},
		{
			q: "What payment methods are supported at checkout?",
			a: "Shopify checkout displays the payment methods and delivery options configured for your address and order.",
		},
	];

	const bowleaseFaqs = [
		{
			q: "How and when should I take Bowlease+ 800 MG?",
			a: "According to the product packaging, take two capsules at bedtime with water, or use as directed by your physician. Because Bowlease+ is labelled as an Ayurvedic proprietary medicine, follow the recommended directions and consult an appropriate healthcare professional if you are unsure whether the product is suitable for you.",
		},
		{
			q: "What are the exact active ingredients and quantities inside each capsule?",
			a: "Each 800 mg capsule contains clearly specified quantities: Sanay extract (300 mg), Kalmegh extract (50 mg), Jeera extract (50 mg), Bhringraj extract (50 mg), Mulethi extract (50 mg), and Mishri powder (300 mg). Preservative: Sodium Benzoate I.P.Q.S.",
		},
		{
			q: "Can Bowlease+ be consumed during pregnancy or while breastfeeding?",
			a: "No. Do not consume during pregnancy or while breastfeeding. For safe and appropriate use, consult an obstetrician or qualified physician for suitable alternatives.",
		},
		{
			q: "What are the packaging precautions and storage recommendations?",
			a: "Do not use if the cap or neck seal is broken. Once the seal has been opened, use the product within 30 days. Keep the bottle tightly closed after use and store in a cool, dry place away from direct sunlight. Keep out of reach of children.",
		},
		{
			q: "Why are standardized herbal extracts paired with Mishri in Bowlease+?",
			a: "Standardized extracts ensure high, consistent potency of therapeutic botanical compounds. In traditional Ayurvedic formulation science, Mishri serves as an authentic Anupana (balancing medium), tempering intense herbal bitterness and fostering smooth gastrointestinal assimilation.",
		},
	];

	const faqs = (product.faqs && product.faqs.length > 0)
		? product.faqs
		: ((product.id?.includes("bowlease") || product.name?.toLowerCase().includes("bowlease"))
			? bowleaseFaqs
			: defaultFaqs);

	return (
		<div className="min-h-screen bg-white pb-32 pt-8 sm:pt-12">
			<div className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-12">
				{/* Subtle Minimal Breadcrumbs */}
				<nav className="flex items-center gap-2 text-[11px] text-ink/40 mb-10 tracking-wider">
					<Link to="/" className="hover:text-ink transition-colors">Home</Link>
					<span>/</span>
					<Link to="/shop" className="hover:text-ink transition-colors">Shop</Link>
					<span>/</span>
					<span className="text-ink/60">{product.category}</span>
					<span>/</span>
					<span className="text-ink font-medium">{product.name}</span>
				</nav>

				{/* SECTION 1: SERENE & SPACIOUS HERO VIEW */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
					{/* Left: Pure & Uncrowded Image Gallery (6 Cols) */}
					<div className="lg:col-span-6 space-y-4">
						{/* Clean Hero Visual without busy banner overlays */}
						<div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#fafafa]">
							<img
								src={galleryImages[activeImageIndex]}
								alt={product.name}
								className="h-full w-full object-cover transition-opacity duration-500"
							/>
						</div>

						{/* Refined Minimalist Thumbnails (automatically shown when multiple images exist) */}
						{galleryImages.length > 1 && (
							<div className="flex items-center gap-3 pt-1">
								{galleryImages.map((img, idx) => (
									<button
										key={idx}
										type="button"
										onClick={() => setActiveImageIndex(idx)}
										className={`relative h-16 w-16 overflow-hidden rounded-xl border transition-all cursor-pointer ${
											activeImageIndex === idx
												? "border-brand opacity-100 ring-1 ring-brand/30"
												: "border-ink/10 opacity-50 hover:opacity-80"
										}`}
									>
										<img
											src={img}
											alt={`View ${idx + 1}`}
											className="h-full w-full object-cover"
										/>
									</button>
								))}
							</div>
						)}
					</div>

					{/* Right: Thoughtful, Breathable Product Details (6 Cols) */}
					<div className="lg:col-span-6 space-y-8 lg:pt-2">
						{/* Category, Rating & Title */}
						<div className="space-y-3">
							<div className="flex items-center justify-between text-xs">
								<span className="text-[11px] font-medium tracking-[0.2em] uppercase text-brand-dark">
									{product.category}
								</span>

								{/* Subtle Rating */}
								<div className="flex items-center gap-1.5 text-xs text-ink/50">
									<div className="flex text-brand">
										{[...Array(5)].map((_, i) => (
											<Star key={i} className="h-3 w-3 fill-brand text-brand" />
										))}
									</div>
									<span className="font-medium text-ink">{product.rating || 4.9}</span>
									<span>({product.reviewsCount || 184})</span>
								</div>
							</div>

							{/* Light, Elegant Title */}
							<h1 className="text-3xl sm:text-4xl font-normal text-ink tracking-tight leading-snug">
								{product.name}
							</h1>

							<p className="text-xs text-ink/40 tracking-wider">
								{product.tagline} • {formatSpec(product)}
							</p>
						</div>

						{/* Price Display */}
						<div className="flex items-baseline gap-3 pt-1">
							<span className="text-2xl sm:text-3xl font-medium text-ink">
								{selectedVariant
									? formatCurrency(
											unitPackPrice,
											selectedVariant.currencyCode || product.currencyCode,
										)
									: "Unavailable"}
							</span>
							{selectedVariant?.compareAtPrice > selectedVariant?.price && (
								<span className="text-sm text-ink/35 line-through">
									{formatCurrency(
										unitOriginalPackPrice,
										selectedVariant.currencyCode || product.currencyCode,
									)}
								</span>
							)}
							{packDiscountPercent > 0 && (
								<span className="text-xs text-brand font-medium tracking-wide">
									Save {packDiscountPercent}%
								</span>
							)}
							{selectedVariant && !selectedVariant.availableForSale && (
								<span className="text-xs text-rose-700">Sold out</span>
							)}
						</div>

						{/* Clean Description */}
						<p className="text-xs sm:text-sm text-ink/65 leading-relaxed font-normal">
							{product.description}
						</p>

						{/* Shopify variant choices */}
						<div className="space-y-2 pt-2">
							<span className="text-[11px] font-medium tracking-wider uppercase text-ink/50 block">
								{hasVariantOptions
									? `Select ${variantOptions
											.filter((option) => option.optionValues.length > 1)
											.map((option) => option.name)
											.join(" / ")}`
									: "Course Selection"}
							</span>
							{hasVariantOptions ? (
								variantOptions
									.filter((option) => option.optionValues.length > 1)
									.map((option) => (
										<div key={option.name} className="space-y-2">
											<span className="block text-xs text-ink/60">
												{option.name}
											</span>
											<div className="grid grid-cols-3 gap-2.5">
												{option.optionValues.map((value) => {
													const matchingVariants = product.variants.filter(
														(variant) =>
															variant.selectedOptions?.some(
																(selected) =>
																	selected.name === option.name &&
																	selected.value === value.name,
															),
													);
													const isSelected =
														resolvedOptionValues[option.name] === value.name;
													const hasAvailableVariant = matchingVariants.some(
														(variant) => variant.availableForSale,
													);
													return (
														<button
															key={value.name}
															type="button"
															disabled={!matchingVariants.length}
															onClick={() =>
																handleOptionValueChange(option.name, value.name)
															}
															className={`py-2.5 px-3 rounded-xl border text-center transition-all ${
																isSelected
																	? "border-ink bg-ink/[0.03] text-ink font-medium"
																	: "border-ink/15 text-ink/60 hover:border-ink/30"
															} ${
																matchingVariants.length
																	? "cursor-pointer"
																	: "cursor-not-allowed opacity-50"
															}`}
														>
															<span className="block text-xs">{value.name}</span>
															<span className="block text-[11px] text-ink/40 mt-0.5">
																{hasAvailableVariant ? "Available" : "Sold out"}
															</span>
														</button>
													);
												})}
											</div>
										</div>
									))
							) : (
							<div className="grid grid-cols-3 gap-2.5">
								<button
									type="button"
									disabled={!singleVariant}
									onClick={() => setSelectedPack("single")}
									className={`py-2.5 px-3 rounded-xl border text-center transition-all ${
										selectedPack === "single"
											? "border-ink bg-ink/[0.03] text-ink font-medium"
											: "border-ink/15 text-ink/60 hover:border-ink/30"
									} ${singleVariant ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
								>
									<span className="block text-xs">1 Bottle</span>
									<span className="block text-[11px] text-ink/40 mt-0.5">30 Days</span>
								</button>

								<button
									type="button"
									disabled={!twinVariant}
									onClick={() => setSelectedPack("twin")}
									className={`py-2.5 px-3 rounded-xl border text-center transition-all ${
										selectedPack === "twin"
											? "border-ink bg-ink/[0.03] text-ink font-medium"
											: "border-ink/15 text-ink/60 hover:border-ink/30"
									} ${twinVariant ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
								>
									<span className="block text-xs">Pack of 2</span>
									<span className="block text-[11px] text-brand font-medium mt-0.5">
										{twinVariant
											? packDiscountPercent > 0 && selectedPack === "twin"
												? `-${getDiscountPercent(twinVariant)}% Off`
												: getDiscountPercent(twinVariant) > 0
													? `-${getDiscountPercent(twinVariant)}% Off`
													: "Shopify price"
											: "Unavailable"}
									</span>
								</button>

								<button
									type="button"
									disabled={!tripleVariant}
									onClick={() => setSelectedPack("transformation")}
									className={`py-2.5 px-3 rounded-xl border text-center transition-all ${
										selectedPack === "transformation"
											? "border-ink bg-ink/[0.03] text-ink font-medium"
											: "border-ink/15 text-ink/60 hover:border-ink/30"
									} ${tripleVariant ? "cursor-pointer" : "cursor-not-allowed opacity-50"}`}
								>
									<span className="block text-xs">Pack of 3</span>
									<span className="block text-[11px] text-brand font-medium mt-0.5">
										{tripleVariant
											? getDiscountPercent(tripleVariant) > 0
												? `-${getDiscountPercent(tripleVariant)}% Off`
												: "Shopify price"
											: "Unavailable"}
									</span>
								</button>
							</div>
							)}
						</div>

						{/* Clean Quantity & Actions */}
						<div className="space-y-4 pt-2">
							<div className="flex flex-col sm:flex-row gap-3">
								<div className="flex items-center gap-3 flex-1 min-w-0">
									{/* Quantity selector */}
									<div className="flex items-center rounded-xl border border-ink/20 bg-white shrink-0">
										<button
											type="button"
											onClick={() => setQuantity((q) => Math.max(1, q - 1))}
											className="h-11 w-10 flex items-center justify-center text-ink/60 hover:text-ink transition-colors cursor-pointer"
											aria-label="Decrease quantity"
										>
											-
										</button>
										<span className="w-8 text-center text-xs font-semibold text-ink">
											{quantity}
										</span>
										<button
											type="button"
											onClick={() => setQuantity((q) => q + 1)}
											className="h-11 w-10 flex items-center justify-center text-ink/60 hover:text-ink transition-colors cursor-pointer"
											aria-label="Increase quantity"
										>
											+
										</button>
									</div>

									{/* Add to Bag / Added to Bag / Update Bag */}
									<button
										type="button"
										disabled={isButtonDisabled}
										onClick={handleAddOrUpdate}
										className={`flex-1 min-w-0 flex items-center justify-center gap-2 rounded-xl py-3.5 px-4 sm:px-6 text-xs font-semibold uppercase tracking-wider text-white transition-all whitespace-nowrap ${
											isButtonDisabled
												? "bg-emerald-600/90 text-white cursor-not-allowed shadow-none opacity-90"
												: "bg-ink hover:bg-brand cursor-pointer shadow-xs active:scale-[0.99]"
										}`}
									>
										{variantUnavailable ? (
											<span>Unavailable</span>
										) : isCartMatch ? (
											<>
												<Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
												<span>Added to Bag</span>
											</>
										) : (
											<>
												<ShoppingBag className="h-4 w-4 shrink-0" />
												<span>
													{isInCart
														? `Update Bag • ${formatCurrency(unitPackPrice * quantity, selectedVariant?.currencyCode || product.currencyCode)}`
														: `Add to Bag • ${formatCurrency(unitPackPrice * quantity, selectedVariant?.currencyCode || product.currencyCode)}`}
												</span>
											</>
										)}
									</button>
								</div>

								{/* Buy Now */}
								<button
									type="button"
									disabled={!selectedVariant?.availableForSale || isUpdating}
									onClick={handleBuyNow}
									className="w-full sm:w-auto flex items-center justify-center rounded-xl border border-ink/30 bg-white py-3.5 px-6 text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:border-ink hover:bg-ink/5 cursor-pointer shrink-0 whitespace-nowrap"
								>
									<span>Buy Now</span>
								</button>
							</div>

							{cartError && (
								<p role="alert" className="text-xs text-red-600">
									{cartError}
								</p>
							)}

							{addedToast && (
								<div className="rounded-xl bg-orange-50 border border-orange-200 p-3 text-xs text-orange-950 flex items-center justify-between animate-in fade-in duration-200">
									<span className="flex items-center gap-2">
										<CheckCircle2 className="h-4 w-4 text-orange-600" />
										<span>{isInCart ? "Cart quantity updated successfully" : "Added to your Botanical Bag"}</span>
									</span>
									<Link to="/cart" className="font-medium underline text-orange-950 hover:text-orange-700">
										View Cart &rarr;
									</Link>
								</div>
							)}

							{/* Quiet Trust Notes */}
							<p className="text-[11px] text-ink/40 tracking-wide pt-1">
								Shopify checkout calculates delivery and displays available payment methods.
							</p>
						</div>
					</div>
				</div>

				{/* SECTION 2: BOTANICAL INGREDIENT HIGHLIGHTS */}
				<div className="mt-28 border-t border-ink/10 pt-16">
					<div className="max-w-xl mb-12">
						<div className="inline-flex items-center gap-2 rounded-full bg-[#17371C]/5 border border-[#17371C]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#17371C] mb-3">
							<Leaf className="h-3.5 w-3.5 text-[#17371C]" />
							<span>Key Botanicals</span>
						</div>
						<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
							Pure Extracts, Preserved Integrity
						</h2>
						<p className="text-xs sm:text-sm text-ink/60 mt-2 leading-relaxed">
							Harvested at peak botanical potency and decocted using classical aqueous extraction methods for maximum bio-availability.
						</p>
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
						{herbs.map((herb, i) => (
							<div
								key={i}
								className="group rounded-2xl border border-ink/10 bg-white p-6 space-y-2.5 transition-all duration-300 hover:border-orange-400 hover:shadow-lg hover:shadow-orange-900/5 hover:-translate-y-0.5"
							>
								<div className="flex items-center justify-between">
									<span className="text-[10px] font-semibold uppercase tracking-wider text-[#17371C] bg-[#17371C]/5 border border-[#17371C]/10 rounded-full px-2.5 py-0.5">
										{herb.part}
									</span>
									<span className="text-[11px] font-serif text-orange-500/50">0{i + 1}</span>
								</div>
								<h3 className="text-base font-semibold text-ink group-hover:text-orange-600 transition-colors">
									{herb.name}
								</h3>
								<p className="text-xs italic text-[#17371C]/60 font-serif">
									{herb.latin}
								</p>
								<p className="text-xs text-ink/70 leading-relaxed pt-1">
									{herb.role}
								</p>
							</div>
						))}
					</div>
				</div>

				{/* SECTION 2B: WHAT'S INSIDE - COMPOSITION & INGREDIENT PANEL */}
				{product.composition && product.composition.length > 0 && (
					<div className="mt-28 border-t border-ink/10 pt-16">
						{/* About formulation header if provided */}
						{product.aboutHeading && (
							<div className="mb-12 rounded-3xl border border-ink/10 bg-[#fafafa] p-8 sm:p-10 space-y-3">
								<div className="inline-flex items-center gap-2 rounded-full bg-[#17371C]/5 border border-[#17371C]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#17371C]">
									<Leaf className="h-3.5 w-3.5 text-[#17371C]" />
									<span>Ayurvedic Formulation</span>
								</div>
								<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
									{product.aboutHeading}
								</h2>
								<p className="text-xs sm:text-sm text-ink/70 leading-relaxed max-w-4xl">
									{product.aboutDescription}
								</p>
							</div>
						)}

						<div className="max-w-2xl mb-10">
							<div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900 mb-3">
								<Info className="h-3.5 w-3.5 text-orange-600" />
								<span>Packaging Transparency</span>
							</div>
							<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
								What's Inside Avyora {product.name}?
							</h2>
							<p className="text-xs sm:text-sm text-ink/60 mt-2 leading-relaxed">
								{product.compositionNote || "Every ingredient is clearly labelled with specified quantities reproduced from the supplied product packaging."}
							</p>
						</div>

						{/* Responsive Composition Table */}
						<div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-xs">
							<div className="overflow-x-auto">
								<table className="w-full text-left border-collapse text-xs sm:text-sm">
									<thead>
										<tr className="border-b border-ink/10 bg-orange-50/60 text-[11px] font-semibold uppercase tracking-wider text-orange-950">
											<th className="py-4 px-5 sm:px-6">Ingredient</th>
											<th className="py-4 px-5 sm:px-6">Botanical Name</th>
											<th className="py-4 px-5 sm:px-6">Part Used</th>
											<th className="py-4 px-5 sm:px-6">Quantity / Amount</th>
											<th className="py-4 px-5 sm:px-6">Form</th>
										</tr>
									</thead>
									<tbody className="divide-y divide-ink/8 text-ink/80">
										{product.composition.map((item, idx) => (
											<tr key={idx} className="hover:bg-orange-50/30 transition-colors">
												<td className="py-3.5 px-5 sm:px-6 font-semibold text-ink">
													{item.ingredient}
												</td>
												<td className="py-3.5 px-5 sm:px-6 italic text-ink/70 font-serif">
													{item.botanicalName}
												</td>
												<td className="py-3.5 px-5 sm:px-6 text-ink/65">
													{item.partUsed}
												</td>
												<td className="py-3.5 px-5 sm:px-6 font-medium text-orange-900">
													<span className="inline-block bg-orange-100/80 border border-orange-200/80 px-2.5 py-0.5 rounded-full text-xs font-semibold">
														{item.amount || item.quantity}
													</span>
												</td>
												<td className="py-3.5 px-5 sm:px-6">
													<span className="text-[11px] uppercase tracking-wider font-medium text-[#17371C] bg-[#17371C]/5 border border-[#17371C]/15 px-2 py-0.5 rounded-full">
														{item.form}
													</span>
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>

							{/* Preservative, Excipients, Flavour & Note Footer */}
							<div className="bg-[#fafafa] border-t border-ink/8 p-5 sm:p-6 space-y-3 text-xs text-ink/60">
								<div className="flex flex-wrap items-center gap-x-6 gap-y-2">
									{product.preservative && (
										<div className="flex items-center gap-2">
											<span className="font-semibold text-ink">Preservative:</span>
											<span className="bg-white border border-ink/15 px-2.5 py-0.5 rounded-md font-mono text-[11px] text-ink/80">
												{product.preservative}
											</span>
										</div>
									)}
									{product.excipients && (
										<div className="flex items-center gap-2">
											<span className="font-semibold text-ink">Excipients:</span>
											<span className="bg-white border border-ink/15 px-2.5 py-0.5 rounded-md font-mono text-[11px] text-ink/80">
												{product.excipients}
											</span>
										</div>
									)}
									{product.flavour && (
										<div className="flex items-center gap-2">
											<span className="font-semibold text-ink">Flavour:</span>
											<span className="bg-white border border-ink/15 px-2.5 py-0.5 rounded-md text-[11px] text-ink/80">
												{product.flavour}
											</span>
										</div>
									)}
								</div>
								{product.compositionNote && (
									<p className="text-[11px] text-ink/50 italic pt-1 border-t border-ink/5">
										{product.compositionNote}
									</p>
								)}
							</div>
						</div>
					</div>
				)}

				{/* SECTION 2C: WHY CHOOSE AVYORA BOWLEASE+ */}
				{product.whyChoose && product.whyChoose.length > 0 && (
					<div className="mt-28 border-t border-ink/10 pt-16">
						<div className="max-w-2xl mb-10">
							<div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900 mb-3">
								<Award className="h-3.5 w-3.5 text-orange-600" />
								<span>Formulation Standards</span>
							</div>
							<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
								{product.whyChooseTitle || `Why Choose ${product.name}?`}
							</h2>
							<p className="text-xs sm:text-sm text-ink/60 mt-2 leading-relaxed">
								{product.whyChooseSubtitle || "Bowlease+ offers a practical way to incorporate a multi-herb Ayurvedic formulation into your routine with clearly identified ingredients in specified quantities."}
							</p>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
							{product.whyChoose.map((point, index) => (
								<div
									key={index}
									className="rounded-2xl border border-ink/10 bg-white p-5 flex items-start gap-3.5 hover:border-orange-300 hover:shadow-sm transition-all"
								>
									<div className="h-7 w-7 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 mt-0.5">
										<Check className="h-4 w-4 text-orange-700 stroke-[2.5]" />
									</div>
									<div>
										<p className="text-xs sm:text-sm font-medium text-ink leading-snug">
											{point}
										</p>
									</div>
								</div>
							))}
						</div>
					</div>
				)}

				{/* SECTION 3: THREE-PHASE SYSTEMIC PROGRESSION */}
				<div className="mt-28 rounded-3xl bg-gradient-to-br from-orange-50/40 via-white to-orange-50/20 border border-orange-200/60 p-8 sm:p-12 shadow-sm">
					<div className="max-w-xl mb-10">
						<div className="inline-flex items-center gap-2 rounded-full bg-orange-100/90 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900 mb-3">
							<Sparkles className="h-3.5 w-3.5 text-orange-600" />
							<span>Systemic Timeline</span>
						</div>
						<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
							The 60-Day Transformation
						</h2>
						<p className="text-xs sm:text-sm text-ink/60 mt-2 leading-relaxed">
							Classical Ayurvedic remedies work deep within bodily Dhatus (tissues) rather than creating transient masking effects.
						</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{/* Phase 1 - Soft Orange */}
						<div className="rounded-2xl border border-orange-200/80 bg-white/95 p-6 space-y-3 shadow-xs hover:shadow-md transition-all relative overflow-hidden">
							<div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 to-orange-500" />
							<div className="flex items-center justify-between">
								<span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-orange-900 bg-orange-100/90 border border-orange-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
									Phase 1 • Days 1-14
								</span>
								<span className="h-6 w-6 rounded-full bg-orange-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
									1
								</span>
							</div>
							<h4 className="text-base font-semibold text-ink">Metabolic Priming</h4>
							<p className="text-xs text-ink/65 leading-relaxed">
								Gentle elimination of accumulated metabolic sluggishness. Ignites digestive Agni and sensitizes cellular receptors for optimal botanical absorption.
							</p>
						</div>

						{/* Phase 2 - Vibrant Orange */}
						<div className="rounded-2xl border border-orange-300/80 bg-white/95 p-6 space-y-3 shadow-xs hover:shadow-md transition-all relative overflow-hidden">
							<div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-orange-600" />
							<div className="flex items-center justify-between">
								<span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-orange-950 bg-orange-100/90 border border-orange-200 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
									Phase 2 • Days 15-35
								</span>
								<span className="h-6 w-6 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
									2
								</span>
							</div>
							<h4 className="text-base font-semibold text-ink">Systemic Equilibrium</h4>
							<p className="text-xs text-ink/65 leading-relaxed">
								Continuous cellular nourishment. Energy reserves stabilize organically with noticeably lower midday fatigue and enhanced stamina throughout the day.
							</p>
						</div>

						{/* Phase 3 - Deep Forest Green (#17371C) minimal accent */}
						<div className="rounded-2xl border border-[#17371C]/20 bg-white/95 p-6 space-y-3 shadow-xs hover:shadow-md transition-all relative overflow-hidden">
							<div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-[#17371C]" />
							<div className="flex items-center justify-between">
								<span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#17371C] bg-[#17371C]/10 border border-[#17371C]/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
									Phase 3 • Days 36-60+
								</span>
								<span className="h-6 w-6 rounded-full bg-[#17371C] text-white font-bold text-xs flex items-center justify-center shadow-xs">
									3
								</span>
							</div>
							<h4 className="text-base font-semibold text-ink">Tissue Rejuvenation</h4>
							<p className="text-xs text-ink/65 leading-relaxed">
								Sustained Rasayana longevity. Internal balance becomes self-sustaining and resilient against stress, seasonal swings, and environmental stressors.
							</p>
						</div>
					</div>
				</div>

				{/* SECTION 4: HOW TO CONSUME & PINCODE ESTIMATOR */}
				<div className="mt-28 grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-ink/10 pt-16">
					{/* Ritual Guide */}
					<div className="lg:col-span-7 rounded-3xl border border-orange-200/70 bg-gradient-to-br from-orange-50/40 via-white to-orange-50/20 p-8 sm:p-10 space-y-4 shadow-sm">
						<div className="inline-flex items-center gap-2 rounded-full bg-orange-100/90 border border-orange-200 text-[10px] font-semibold uppercase tracking-wider text-orange-900 px-3 py-1">
							<Clock className="h-3.5 w-3.5 text-orange-700" />
							<span>Dinacharya Ritual</span>
						</div>
						<h3 className="text-2xl font-normal text-ink tracking-tight">
							Classical Daily Consumption
						</h3>
						<p className="text-xs sm:text-sm text-ink/70 leading-relaxed">
							{product.usageInstructions || "Dilute 30ml with lukewarm water twice daily before meals, or as guided by your Ayurvedic physician."}
						</p>
						<div className="rounded-xl bg-orange-50 border border-orange-200/80 p-4 text-xs text-orange-950 leading-relaxed">
							<span className="font-semibold text-orange-950">Vaidya's Guidance:</span> {product.howToUseNote || "Allow 20 to 30 minutes before taking tea, coffee, or heavy meals to facilitate maximum mucosal assimilation."}
						</div>

						<div className="pt-2">
							<Link
								to="/support"
								className="inline-flex items-center gap-2 rounded-xl bg-white border border-orange-300/80 px-4 py-2.5 text-xs font-medium text-orange-900 shadow-xs hover:bg-orange-500 hover:text-white transition-all"
							>
								<Stethoscope className="h-4 w-4" />
								<span>Have questions about your Prakriti? Speak with our Vaidyas</span>
								<ArrowRight className="h-3.5 w-3.5" />
							</Link>
						</div>
					</div>

					{/* Delivery Check */}
					<div className="min-w-0 lg:col-span-5 rounded-3xl border border-ink/10 bg-white p-5 sm:p-8 space-y-4 shadow-sm flex flex-col justify-between">
						<div className="min-w-0">
							<div className="inline-flex items-center gap-2 rounded-full bg-orange-100/80 border border-orange-200 text-[10px] font-semibold uppercase tracking-wider text-orange-900 px-3 py-1 mb-2">
								<Truck className="h-3.5 w-3.5 text-orange-600" />
								<span>Pan-India Logistics</span>
							</div>
							<h4 className="text-base font-semibold leading-snug text-ink">Check Delivery Availability</h4>
							<p className="text-xs text-ink/55 mt-1">Shopify confirms delivery rates and available methods at checkout for your address.</p>

							<form onSubmit={handleCheckPincode} className="flex min-w-0 gap-2 pt-4">
								<input
									type="text"
									value={pincode}
									onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
									maxLength={6}
									inputMode="numeric"
									pattern="[0-9]{6}"
									aria-label="6-digit postal code"
									placeholder="Enter 6-digit PIN (e.g. 110001)"
									className="w-0 min-w-0 flex-1 rounded-xl border border-ink/20 px-3 py-2.5 text-xs text-ink focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none sm:px-3.5"
								/>
								<button
									type="submit"
									className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-orange-600 transition-colors cursor-pointer sm:px-5"
								>
									Verify
								</button>
							</form>

							{pincodeStatus && (
								<div className={`mt-3 rounded-xl p-3 text-xs flex items-center gap-2 ${
									pincodeStatus.valid 
										? "bg-[#17371C]/5 border border-[#17371C]/20 text-[#17371C]" 
										: "bg-red-50 border border-red-200 text-red-700"
								}`}>
									{pincodeStatus.valid && <CheckCircle2 className="h-4 w-4 text-[#17371C] shrink-0" />}
									<span>{pincodeStatus.msg}</span>
								</div>
							)}
						</div>

						<div className="pt-4 border-t border-ink/8 flex items-center justify-between text-[11px] text-ink/50">
							<span className="flex items-center gap-1.5">
								<ShieldCheck className="h-3.5 w-3.5 text-[#17371C]" />
								100% Genuine Direct Dispatch
							</span>
							<span className="flex items-center gap-1.5">
								<Award className="h-3.5 w-3.5 text-orange-600" />
								GMP Certified
							</span>
						</div>
					</div>
				</div>

				{/* SECTION 4B: IMPORTANT PRECAUTIONS & SAFETY ADVISORY */}
				{product.precautions && product.precautions.length > 0 && (
					<div className="mt-20 rounded-3xl border border-amber-300/80 bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 p-8 sm:p-10 shadow-xs">
						<div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6 pb-6 border-b border-amber-200/60">
							<div className="space-y-1.5">
								<div className="inline-flex items-center gap-2 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-900">
									<AlertTriangle className="h-3.5 w-3.5 text-amber-700" />
									<span>Safety Protocol</span>
								</div>
								<h3 className="text-2xl font-normal text-ink tracking-tight">
									Important Precautions
								</h3>
								<p className="text-xs text-ink/65">
									For safe and appropriate use, follow the precautions provided on the product packaging.
								</p>
							</div>
							<div className="inline-flex items-center gap-2 rounded-xl bg-white border border-amber-200 px-4 py-2 text-xs text-amber-900 font-medium shadow-xs">
								<ShieldAlert className="h-4 w-4 text-amber-700" />
								<span>Ayurvedic Proprietary Medicine</span>
							</div>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
							{product.precautions.map((prec, i) => (
								<div
									key={i}
									className="rounded-2xl border border-amber-200/70 bg-white/90 p-4 flex items-start gap-3 shadow-2xs hover:border-amber-400 transition-colors"
								>
									<span className="h-6 w-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
										!
									</span>
									<p className="text-xs sm:text-[13px] text-ink/80 leading-relaxed font-medium">
										{prec}
									</p>
								</div>
							))}
						</div>
					</div>
				)}

				{/* SECTION 4C: SIMPLE BOTANICAL WELLNESS, THE AVYORA WAY */}
				{product.simpleWellnessText && (
					<div className="mt-20 rounded-3xl bg-gradient-to-br from-[#17371C]/5 via-[#17371C]/[0.02] to-orange-50/30 border border-[#17371C]/15 p-8 sm:p-12 shadow-sm text-center">
						<div className="max-w-2xl mx-auto space-y-4">
							<div className="inline-flex items-center gap-2 rounded-full bg-[#17371C]/10 border border-[#17371C]/20 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#17371C]">
								<Leaf className="h-3.5 w-3.5 text-[#17371C]" />
								<span>Our Formulation Philosophy</span>
							</div>
							<h3 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
								{product.simpleWellnessTitle || "Simple Botanical Wellness, the Avyora Way"}
							</h3>
							<p className="text-xs sm:text-sm text-ink/75 leading-relaxed font-normal">
								{product.simpleWellnessText}
							</p>
						</div>
					</div>
				)}

				{/* SECTION 5: FREQUENTLY ASKED QUESTIONS - RICH ACCORDION CARDS WITH ORANGE ACCENTS */}
				<div className="mt-28 border-t border-ink/10 pt-16">
					<div className="max-w-2xl mb-10">
						<div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900 mb-3">
							<HelpCircle className="h-3.5 w-3.5 text-orange-600" />
							<span>Formulation Insights</span>
						</div>
						<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
							Frequently Asked Questions
						</h2>
						<p className="text-xs sm:text-sm text-ink/60 mt-2 leading-relaxed">
							Essential answers about botanical purity, classical synergy, dosing schedules, and Ayurvedic safety protocols.
						</p>
					</div>

					<div className="max-w-3xl space-y-3.5">
						{faqs.map((faq, index) => {
							const isOpen = openFaq === index;
							return (
								<div 
									key={index} 
									className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
										isOpen 
											? "bg-gradient-to-br from-orange-50/70 via-amber-50/30 to-white border-orange-400 shadow-md shadow-orange-900/5" 
											: "bg-white border-ink/10 hover:border-orange-300 hover:bg-orange-50/20"
									}`}
								>
									<button
										type="button"
										onClick={() => setOpenFaq(isOpen ? null : index)}
										className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 cursor-pointer group"
									>
										<div className="flex items-center gap-3.5">
											<span className={`h-7 w-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
												isOpen 
													? "bg-orange-500 text-white shadow-xs" 
													: "bg-orange-100/90 text-orange-900 group-hover:bg-orange-200"
											}`}>
												Q
											</span>
											<span className={`text-sm sm:text-[15px] transition-colors ${
												isOpen ? "font-semibold text-orange-950" : "font-medium text-ink group-hover:text-orange-950"
											}`}>
												{faq.q}
											</span>
										</div>
										<span className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
											isOpen ? "bg-orange-100 text-orange-700 rotate-180" : "bg-ink/5 text-ink/40 group-hover:bg-ink/10"
										}`}>
											<ChevronDown className="h-4 w-4" />
										</span>
									</button>
									
									{isOpen && (
										<div className="px-5 sm:px-6 pb-6 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">
											<div className="border-l-2 border-orange-400 pl-4 py-1 ml-3.5">
												<p className="text-xs sm:text-sm text-ink/75 leading-relaxed">
													{faq.a}
												</p>
											</div>
										</div>
									)}
								</div>
							);
						})}
					</div>

					{/* Ayurvedic Vaidya Consultation Banner */}
					<div className="mt-8 max-w-3xl rounded-2xl bg-gradient-to-r from-orange-50 via-amber-50/50 to-white border border-orange-300/80 p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
						<div className="flex items-center gap-4">
							<div className="h-12 w-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0 shadow-xs">
								<Stethoscope className="h-6 w-6 text-orange-600" />
							</div>
							<div>
								<h4 className="text-sm font-semibold text-ink">Have a personal health or dosha inquiry?</h4>
								<p className="text-xs text-ink/65 mt-0.5">
									Our certified Ayurvedic Vaidyas are available for complimentary one-on-one consultation.
								</p>
							</div>
						</div>
						<Link
							to="/support"
							className="whitespace-nowrap rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-orange-700 transition-colors inline-flex items-center gap-2 cursor-pointer shrink-0"
						>
							<span>Ask a Vaidya</span>
							<ArrowRight className="h-3.5 w-3.5" />
						</Link>
					</div>
				</div>

				{/* SECTION 6: PATRON REVIEWS */}
				<div className="mt-28 border-t border-ink/10 pt-16">
					<div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
						<div>
							<div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900 mb-2">
								<Award className="h-3.5 w-3.5 text-orange-600" />
								<span>Patron Feedback</span>
							</div>
							<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
								Verified Community Reviews
							</h2>
						</div>

						<div className="flex items-center gap-3 bg-orange-50 border border-orange-200/80 rounded-2xl px-4 py-2 text-xs text-orange-950">
							<div className="flex text-orange-500">
								{[...Array(5)].map((_, i) => (
									<Star key={i} className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
								))}
							</div>
							<span className="font-semibold text-ink">4.9 / 5</span>
							<span className="text-ink/40">•</span>
							<span className="text-ink/60">184 Verified Patrons</span>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						{CUSTOMER_REVIEWS.map((rev) => (
							<div
								key={rev.id}
								className="rounded-2xl border border-ink/10 bg-white p-6 space-y-3.5 shadow-xs hover:border-orange-200 hover:shadow-md transition-all"
							>
								<div className="flex items-center justify-between text-xs">
									<div className="flex text-orange-500">
										{[...Array(rev.rating)].map((_, i) => (
											<Star key={i} className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
										))}
									</div>
									<span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#17371C] bg-[#17371C]/5 border border-[#17371C]/15 px-2 py-0.5 rounded-full">
										<CheckCircle2 className="h-3 w-3 text-[#17371C]" />
										Verified Buyer
									</span>
								</div>

								<h4 className="text-sm font-semibold text-ink">
									"{rev.title}"
								</h4>

								<p className="text-xs text-ink/70 leading-relaxed">
									{rev.body}
								</p>

								<div className="pt-2 border-t border-ink/5 flex items-center justify-between text-[11px] text-ink/50">
									<div className="flex items-center gap-2">
										<span className="h-6 w-6 rounded-full bg-orange-100 text-orange-900 font-bold text-[10px] flex items-center justify-center">
											{rev.author.charAt(0)}
										</span>
										<span className="font-medium text-ink">{rev.author}</span>
									</div>
									<span>{rev.location}</span>
								</div>
							</div>
						))}
					</div>
				</div>

				{/* SECTION 7: COMPLEMENTARY REMEDIES */}
				<div className="mt-28 border-t border-ink/10 pt-16">
					<div className="flex items-center justify-between mb-8">
						<div>
							<div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900 mb-2">
								<Sparkles className="h-3.5 w-3.5 text-orange-600" />
								<span>Ayurvedic Dispensary</span>
							</div>
							<h2 className="text-2xl sm:text-3xl font-normal text-ink tracking-tight">
								Complementary Formulations
							</h2>
						</div>
						<Link to="/shop" className="text-xs text-orange-600 font-semibold hover:underline inline-flex items-center gap-1">
							<span>View Entire Catalog</span>
							<ArrowRight className="h-3.5 w-3.5" />
						</Link>
					</div>

					<div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
						{complementaryLoading ? (
							<p className="col-span-full py-8 text-center text-sm text-ink/50" role="status">
								Loading complementary formulations...
							</p>
						) : activeComplementaryState?.products.length ? (
							activeComplementaryState.products.map((rel) => {
								const discountPercent = getDiscountPercent({
									price: rel.price,
									compareAtPrice: rel.originalPrice,
								});
								return (
									<Link
										key={rel.shopifyId || rel.id || rel.slug}
										to={`/product/${rel.slug || rel.id}`}
										className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition-all duration-300 hover:border-orange-400 hover:shadow-lg hover:shadow-orange-900/5"
									>
										<div className="aspect-[4/5] w-full overflow-hidden bg-[#fafafa] relative">
											<img
												src={rel.imageUrl}
												alt={rel.name}
												className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
											/>
											<span className="absolute top-2.5 left-2.5 text-[9px] font-semibold uppercase tracking-wider text-orange-900 bg-orange-100/90 border border-orange-200 px-2 py-0.5 rounded-full shadow-xs">
												{rel.category}
											</span>
											{discountPercent > 0 ? (
												<span className="absolute top-2.5 right-2.5 rounded-full bg-orange-600 px-2 py-0.5 text-[9px] font-semibold text-white">
													-{discountPercent}%
												</span>
											) : !rel.availableForSale ? (
												<span className="absolute top-2.5 right-2.5 rounded-full border border-ink/10 bg-white/90 px-2 py-0.5 text-[9px] font-semibold text-ink/60">
													Sold out
												</span>
											) : null}
										</div>
										<div className="p-4 space-y-1">
											<h4 className="text-sm font-semibold text-ink group-hover:text-orange-600 transition-colors truncate">
												{rel.name}
											</h4>
											<div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
												<span className="text-xs font-bold text-ink">
													{formatCurrency(rel.price, rel.currencyCode)}
												</span>
												{rel.originalPrice > rel.price && (
													<span className="text-[11px] text-ink/40 line-through">
														{formatCurrency(rel.originalPrice, rel.currencyCode)}
													</span>
												)}
											</div>
											<div className="flex items-center justify-between pt-1">
												<span
													className={`text-[10px] font-medium ${
														rel.availableForSale
															? "text-emerald-700"
															: "text-ink/50"
													}`}
												>
													{rel.availableForSale ? "Available" : "Sold out"}
												</span>
												<span className="text-[11px] text-orange-600 font-medium group-hover:underline">
													Explore &rarr;
												</span>
											</div>
										</div>
									</Link>
								);
							})
						) : (
							<p className="col-span-full py-8 text-center text-sm text-ink/50" role="status">
								{activeComplementaryState?.error
									? "Complementary formulations are temporarily unavailable."
									: "No complementary formulations are available for this product yet."}
							</p>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
