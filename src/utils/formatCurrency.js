export function formatCurrency(amount, currencyCode = "INR") {
	const numericAmount = Number(amount);
	if (!Number.isFinite(numericAmount)) return "";
	try {
		return new Intl.NumberFormat("en-IN", {
			style: "currency",
			currency: currencyCode || "INR",
			maximumFractionDigits: 2,
		}).format(numericAmount);
	} catch {
		return `${currencyCode || "INR"} ${numericAmount.toFixed(2)}`;
	}
}
