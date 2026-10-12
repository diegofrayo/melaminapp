import cn from "@diegofrayo-pkg/cn";

export const dropdownStyles = {
	trigger: cn(
		"cursor-pointer rounded-md text-neutral-700 transition-colors hover:bg-neutral-100",
		"focus-visible:outline-2 focus-visible:outline-sky-500 data-popup-open:bg-neutral-100",
	),
	positioner: cn(),
	popup: cn("w-48 border-neutral-200 bg-white shadow-lg"),
	item: cn("data-highlighted:bg-neutral-100"),
	itemDanger: cn("text-red-600"),
};
