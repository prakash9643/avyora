import { useState } from "react";
import { MapPin, Phone, Mail, Clock, ChevronDown, CheckCircle2, Send, Sparkles, Globe } from "lucide-react";
import { contactApi, newsletterApi } from "../../api";

const TOPICS = [
  "Select a topic",
  "Order Issue",
  "Shipping & Delivery",
  "Returns & Refunds",
  "Product Information",
  "Account Help",
  "Other",
];

const INFO_CARDS = [
  {
    icon: MapPin,
    title: "Visit us",
    detail: "Khasra no. 546 KH, Salempur Mehdood-1",
    sub: "Haridwar (Uttarakhand)-249402",
  },
  {
    icon: Phone,
    title: "Customer Care Cell",
    detail: "+91 9105670567",
    sub: "9am–6pm IST, Mon–Sat",
    href: "tel:+919105670567",
  },
  {
    icon: Mail,
    title: "Email us",
    detail: "support@avyoranatural.com",
    sub: "Reply within 24 hours",
    href: "mailto:support@avyoranatural.com",
  },
  {
    icon: Globe,
    title: "Website",
    detail: "www.avyoranatural.com",
    sub: "Official online store",
    href: "https://www.avyoranatural.com",
  },
];

const FAQS = [
  {
    question: "How do I place an order?",
    answer:
      "Browse our Shop, add items to your cart, and proceed to checkout. You can pay securely via card, net banking, or UPI.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit/debit cards, net banking, UPI, and select digital wallets at checkout.",
  },
  {
    question: "How long does shipping take?",
    answer:
      "Standard delivery takes 4–7 business days. Express options are available at checkout for select pin codes.",
  },
  {
    question: "Can I return or exchange an item?",
    answer:
      "Yes — we accept returns within 14 days of delivery for unopened, undamaged items. Reach out to us with your order number to initiate a return.",
  },
  {
    question: "How do I track my order?",
    answer:
      "Once your order ships, you'll receive a tracking link via email. You can also check your order status by logging into your account.",
  },
];

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 overflow-hidden mb-3.5 ${
        open
          ? "bg-gradient-to-br from-orange-50/70 via-amber-50/30 to-white border-orange-400 shadow-md shadow-orange-900/5"
          : "bg-white border-ink/10 hover:border-orange-300 hover:bg-orange-50/20"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between p-5 sm:p-6 text-left focus:outline-none cursor-pointer group gap-4"
      >
        <div className="flex items-center gap-3.5">
          <span
            className={`h-7 w-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
              open
                ? "bg-orange-500 text-white shadow-xs"
                : "bg-orange-100/90 text-orange-900 group-hover:bg-orange-200"
            }`}
          >
            Q
          </span>
          <span
            className={`text-sm sm:text-[15px] transition-colors ${
              open ? "font-semibold text-orange-950" : "font-medium text-ink group-hover:text-orange-950"
            }`}
          >
            {question}
          </span>
        </div>
        <span
          className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
            open
              ? "bg-orange-100 text-orange-700 rotate-180"
              : "bg-ink/5 text-ink/40 group-hover:bg-ink/10"
          }`}
        >
          <ChevronDown className="h-4 w-4" />
        </span>
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "max-h-60 pb-6 opacity-100 px-5 sm:px-6" : "max-h-0 opacity-0 px-5 sm:px-6"
        }`}
      >
        <div className="border-l-2 border-orange-400 pl-4 py-1 ml-3.5">
          <p className="text-xs sm:text-sm leading-relaxed text-ink/75">
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}

const inputBase =
  "w-full border border-ink/12 bg-white px-4 py-3 text-sm text-ink placeholder:text-ink/30 focus:border-ink/50 focus:outline-none transition-colors duration-200 rounded-none";
const labelBase =
  "mb-1.5 block text-[10px] font-bold uppercase tracking-[0.15em] text-ink/40";

export default function SupportPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: TOPICS[0],
    orderNumber: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subLoading, setSubLoading] = useState(false);
  const [subError, setSubError] = useState("");

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setFormError("");
    setFormLoading(true);
    try {
      await contactApi.submit({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.topic,
        topic: form.topic,
        orderNumber: form.orderNumber.trim(),
        message: form.message.trim(),
      });
      setSubmitted(true);
    } catch (error) {
      setFormError(
        error.response?.data?.message ||
          "Unable to send your message right now. Please try again."
      );
    } finally {
      setFormLoading(false);
    }
  }

  async function handleSubscribe(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubError("");
    try {
      setSubLoading(true);
      await newsletterApi.subscribe(newsletterEmail.trim(), "support_page");
      setSubscribed(true);
    } catch (err) {
      setSubError(
        err.response?.data?.message ||
          "Unable to subscribe right now. Please try again."
      );
    } finally {
      setSubLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">

      {/* ── HERO ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-[420px] sm:min-h-[520px] flex items-center px-6 sm:px-10">
        {/* Background image */}
        <picture className="pointer-events-none absolute inset-0 select-none">
          <source media="(max-width: 639px)" srcSet="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEfs6jBVijnFCm6BKV31tqXpeiP9GDZ5kSxcUo" />
          <img
            src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvE0ddOqUbq6JjFaVrX3oynW5YEu1m2cxTgh79k"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover"
          />
        </picture>
        
      </section>

      {/* ── INFO CARDS ───────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12 -mt-6 pb-16 relative z-10">
        <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4 bg-ink/8 border border-ink/8 overflow-hidden">
          {INFO_CARDS.map(({ icon: Icon, title, detail, sub, href }) => (
            <div
              key={title}
              className="group bg-white px-8 py-8 flex flex-col gap-3 hover:bg-[#f8f6f3] transition-colors duration-300"
            >
              <div className="flex h-9 w-9 items-center justify-center border border-ink/10 bg-[#f8f6f3] group-hover:bg-white transition-colors duration-300">
                <Icon className="h-4 w-4 text-ink/60" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40 mb-1">
                  {title}
                </p>
                {href ? (
                  <a
                    href={href}
                    {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="text-sm font-semibold text-ink hover:text-orange-600 transition-colors block"
                  >
                    {detail}
                  </a>
                ) : (
                  <p className="text-sm font-semibold text-ink">{detail}</p>
                )}
                <p className="mt-0.5 text-xs text-ink/45">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FORM + SIDE IMAGE ────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12 pb-24 sm:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-0 border border-ink/8 overflow-hidden">

          {/* Form panel */}
          <div className="p-8 sm:p-12 lg:p-14 bg-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/40 mb-2">
              Send a message
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink mb-8">
              How can we help you?
            </h2>

            {submitted ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f0faf4] border border-green-100">
                  <CheckCircle2 className="h-7 w-7 text-green-600" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-lg font-bold text-ink">Message received!</p>
                  <p className="mt-1.5 text-sm text-ink/55">
                    We'll get back to you within 1–2 business days.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: "", email: "", topic: TOPICS[0], orderNumber: "", message: "" });
                  }}
                  className="mt-2 text-xs font-bold uppercase tracking-widest text-ink border border-ink/20 px-6 py-2.5 hover:bg-ink hover:text-white transition-colors cursor-pointer"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name + Email row */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="support-name" className={labelBase}>Name</label>
                    <input
                      id="support-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Jane Smith"
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label htmlFor="support-email" className={labelBase}>Email</label>
                    <input
                      id="support-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="jane@example.com"
                      className={inputBase}
                    />
                  </div>
                </div>

                {/* Topic + Order Number row */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="support-topic" className={labelBase}>Topic</label>
                    <div className="relative">
                      <select
                        id="support-topic"
                        name="topic"
                        value={form.topic}
                        onChange={handleChange}
                        className={`${inputBase} pr-10 appearance-none cursor-pointer`}
                      >
                        {TOPICS.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/35" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="support-order" className={labelBase}>
                      Order # <span className="normal-case font-normal tracking-normal">(optional)</span>
                    </label>
                    <input
                      id="support-order"
                      name="orderNumber"
                      type="text"
                      value={form.orderNumber}
                      onChange={handleChange}
                      placeholder="#AVY-00001"
                      className={inputBase}
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="support-message" className={labelBase}>Message</label>
                  <textarea
                    id="support-message"
                    name="message"
                    required
                    rows={6}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Tell us what's on your mind..."
                    className={`${inputBase} resize-none`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="group flex items-center gap-2.5 bg-ink px-8 py-3.5 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-ink/80 cursor-pointer"
                >
                  {formLoading ? "Sending..." : "Send Message"}
                  <Send className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5" strokeWidth={2} />
                </button>
                {formError && (
                  <p role="alert" className="text-sm text-red-600">
                    {formError}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Side image */}
          <div className="hidden lg:block relative overflow-hidden bg-[#f8f6f3]">
            <img
              src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEuUTfnVjLLZkGYVpDovNnA0CbOslXwt62zIc7"
              alt="Avyora botanical products"
              className="h-full w-full object-cover"
            />
            {/* Subtle overlay card */}
            <div className="absolute bottom-8 left-6 right-6 bg-white/90 backdrop-blur-sm p-5 border border-white/60">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/40 mb-1">
                Response time
              </p>
              <p className="text-base font-bold text-ink">Within 24 hours</p>
              <p className="mt-1 text-xs text-ink/55">
                Our support team is active Mon–Sat, 9am–6pm IST.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-b from-orange-50/30 to-white px-6 sm:px-10 lg:px-12 py-20 sm:py-28 border-t border-ink/5">
        <div className="mx-auto max-w-7xl grid grid-cols-1 gap-14 lg:grid-cols-[340px_1fr] lg:gap-20 items-start">
          {/* Left label */}
          <div className="lg:sticky lg:top-28">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900 mb-3">
              <Sparkles className="h-3.5 w-3.5 text-orange-600" />
              <span>Questions Answered</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-normal tracking-tight text-ink leading-tight">
              Curated Answers to Common Enquiries
            </h2>
            <p className="mt-4 text-sm text-ink/60 leading-relaxed">
              Can't find what you're looking for? Speak directly with our dedicated wellness concierge or submit the enquiry form above.
            </p>

            <div className="mt-8 rounded-2xl bg-white border border-ink/10 p-5 space-y-2 shadow-xs">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-orange-600">Customer Care Cell</p>
              <a href="tel:+919105670567" className="text-sm font-semibold text-ink hover:text-orange-600 transition-colors block">
                +91 9105670567
              </a>
              <p className="text-xs text-ink/50">support@avyoranatural.com • 9am–6pm IST</p>
              <p className="text-[11px] text-ink/40">Haridwar (Uttarakhand)-249402</p>
            </div>
          </div>

          {/* Right accordion */}
          <div>
            {FAQS.map((faq) => (
              <FAQItem key={faq.question} {...faq} />
            ))}
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER BANNER ────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-12 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center bg-gradient-to-br from-orange-50/40 via-white to-orange-50/20 border border-orange-200/60 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-8 sm:p-12 lg:p-16 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-orange-900">
              <span>Ayurvedic Journal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight text-ink">
              Stay ahead with exclusive patron privileges
            </h2>
            <p className="text-xs sm:text-sm text-ink/65 leading-relaxed max-w-md">
              Receive seasonal wellness routines, rare herbal harvest announcements, and subscriber-only privileges straight to your inbox.
            </p>
            {subscribed ? (
              <p className="text-xs font-semibold uppercase tracking-wider text-[#17371C] pt-2 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#17371C]" />
                Thank you for subscribing to our journal!
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="mt-6 flex flex-col sm:flex-row gap-3 pt-2 max-w-md"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  disabled={subLoading}
                  className="flex-1 rounded-xl bg-white border border-ink/15 px-4 py-2.5 text-xs text-ink placeholder:text-ink/40 focus:border-orange-500 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={subLoading}
                  className="rounded-xl bg-orange-600 px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-orange-700 cursor-pointer whitespace-nowrap shadow-xs disabled:opacity-60"
                >
                  {subLoading ? "Subscribing..." : "Subscribe"}
                </button>
              </form>
            )}

            {subError && (
              <p className="text-xs text-red-600 font-medium pt-1">
                {subError}
              </p>
            )}
          </div>
          <div className="aspect-[4/3] md:aspect-auto md:h-full w-full overflow-hidden">
            <img
              src="https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEQYbQ05XMuLUnmq8vD9extcKB5IHoAXiTEWrN"
              alt="Avyora botanical wellness"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
