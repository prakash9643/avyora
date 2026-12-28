export default function WhyAvyora() {
	const items = [
		{
			number: "01",
			title: "Botanical Ingredients",
			description:
				"Inspired by the potential of plants and traditional botanical knowledge.",
		},
		{
			number: "02",
			title: "Purposeful Formulations",
			description:
				"Each formulation is developed around a specific everyday wellness need.",
		},
		{
			number: "03",
			title: "Quality Focused",
			description:
				"Care and attention guide our approach from ingredient selection to the finished product.",
		},
		{
			number: "04",
			title: "Transparent by Choice",
			description:
				"Clear information helps you understand what you’re choosing for your wellness routine.",
		},
	];

	return (
		<section className="border-t border-ink/10 bg-[#fafafa] px-4 py-16 sm:px-8 sm:py-20 lg:px-12">
			<div className="mx-auto max-w-7xl">
				{/* Section Header */}
				<div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
					<p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
						Why Avyora
					</p>
					<h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl md:text-4xl">
						A Thoughtful Approach to Wellness
					</h2>
				</div>

				{/* 4 Pillars Grid */}
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
					{items.map((item) => (
						<div
							key={item.number}
							className="border border-ink/10 bg-white p-6 sm:p-8 space-y-3"
						>
							<span className="text-xs font-semibold tracking-wider text-ink/40 font-mono">
								{item.number}
							</span>
							<h3 className="text-base font-bold text-ink sm:text-lg">
								{item.title}
							</h3>
							<p className="text-xs sm:text-sm leading-relaxed text-ink/65">
								{item.description}
							</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
