import { useState, useEffect, useRef, useCallback } from "react";

const SLIDES = [
	{
		image: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEtS96xneZ5fWGxyrRFeTEqmVD3lXagQPB26zI",
		mobileImage: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvETFyWB15Xcmd5gw1jYLqKRvaV6kZJHiDsn8Ue",
		cta: "Explore Avyora",
	},
	{
		image: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEQYbQ05XMuLUnmq8vD9extcKB5IHoAXiTEWrN",
		mobileImage: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEFvmZmPVDUniY9gG6fxbjshkvWTJtARzoSdr8",
		cta: "Explore Avyora",
	},
	{
		image: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvEUfkEdbAGEdSnVxeJQN5aHwtkW20c7oqvmgu9",
		mobileImage: "https://o5muvqt1mq.ufs.sh/f/iTmOdXzfVjvETBzkIl65Xcmd5gw1jYLqKRvaV6kZJHiDsn8U",
		cta: "Explore Avyora",
	},
];

const AUTOPLAY_MS = 6000;

export default function HeroSlider() {
	const [index, setIndex] = useState(0);
	const [paused, setPaused] = useState(false);
	const timeoutRef = useRef(null);

	const goTo = useCallback((i) => {
		setIndex((i + SLIDES.length) % SLIDES.length);
	}, []);

	useEffect(() => {
		if (paused) return;
		timeoutRef.current = setTimeout(() => {
			goTo(index + 1);
		}, AUTOPLAY_MS);
		return () => clearTimeout(timeoutRef.current);
	}, [index, paused, goTo]);

	return (
		// Outer padding keeps the hero off the viewport edges on every breakpoint.
		<div className="w-full px-4 py-4 sm:px-8 sm:py-6 lg:px-12 lg:py-8">
			<section
				className="relative mx-auto h-[420px] w-full max-w-7xl overflow-hidden bg-ink sm:h-[520px] md:h-[600px] lg:h-[640px]"
				onMouseEnter={() => setPaused(true)}
				onMouseLeave={() => setPaused(false)}
			>
				{/* Slide track: a wide flex row that slides via transform, so motion is
            one continuous translate rather than a hard cut between images. */}
				<div
					className="flex h-full w-full transition-transform duration-1000 ease-[cubic-bezier(0.65,0,0.35,1)]"
					style={{ transform: `translateX(-${index * 100}%)` }}
				>
					{SLIDES.map((slide, i) => (
						<div
							key={slide.image}
							className="relative h-full w-full flex-shrink-0"
							aria-hidden={i !== index}
						>
							<picture className="absolute inset-0">
								<source media="(max-width: 639px)" srcSet={slide.mobileImage} />
								<img
									src={slide.image}
									alt="Avyora"
									className="h-full w-full object-cover object-center"
								/>
							</picture>

							{/* Button: at the bottom center with zero gradient overlay */}
							<div className="relative flex h-full flex-col items-center justify-end pb-14 sm:pb-20 md:pb-24">
								<a
									href="/shop"
									className="pointer-events-auto bg-white px-6 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-ink transition-all duration-700 ease-out hover:bg-brand hover:text-white sm:px-8 sm:py-3 sm:text-xs"
									style={{
										opacity: i === index ? 1 : 0,
										transform:
											i === index
												? "translateY(0)"
												: "translateY(12px)",
										transitionDelay:
											i === index
												? "420ms"
												: "0ms",
									}}
								>
									{slide.cta}
								</a>
							</div>
						</div>
					))}
				</div>

				{/* Dot indicators */}
				<div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2 sm:bottom-6">
					{SLIDES.map((_, i) => (
						<button
							key={i}
							type="button"
							aria-label={`Go to slide ${i + 1}`}
							onClick={() => goTo(i)}
							className="group py-2"
						>
							<span
								className={`block h-1.5 transition-all duration-500 ease-out ${
									i === index
										? "w-6 bg-white"
										: "w-1.5 bg-white/50 group-hover:bg-white/80"
								}`}
							/>
						</button>
					))}
				</div>
			</section>
		</div>
	);
}
