import cn from "@diegofrayo-pkg/cn";

// --- STYLES ---

export const checkboxStyles = {
	root: cn(
		"border-neutral-300 bg-white",
		"data-checked:border-sky-600 data-checked:bg-sky-600",
		"data-indeterminate:border-sky-600 data-indeterminate:bg-sky-600",
		"focus-visible:ring-sky-500",
	),
	indicator: cn("text-white"),
	label: cn("text-sm text-neutral-700"),
};
