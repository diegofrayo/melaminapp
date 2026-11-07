import cn from "@diegofrayo-pkg/cn";
import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";

// --- PROPS ---

const DropdownItemVariants = keyMirror(["DEFAULT", "DANGER"]);
type DropdownItemVariant = keyof typeof DropdownItemVariants;

export { DropdownItemVariants, type DropdownItemVariant };

// --- STYLES ---

export const dropdownStyles = {
	trigger: cn(
		"cursor-pointer rounded-md text-neutral-700 transition-colors hover:bg-neutral-100",
		"focus-visible:outline-2 focus-visible:outline-sky-500 data-popup-open:bg-neutral-100",
	),
	positioner: cn(),
	popup: cn("w-48 border-neutral-200 bg-white shadow-lg"),
	item: cn("data-disabled:cursor-not-allowed data-disabled:opacity-50 data-highlighted:bg-neutral-100"),
	itemDanger: cn("text-red-600"),
	separator: cn("bg-neutral-200"),
};
