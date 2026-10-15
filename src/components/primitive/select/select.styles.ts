import cn from "@diegofrayo-pkg/cn";
import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";

// --- PROPS ---

const SelectVariants = keyMirror(["UNSTYLED", "STYLED"]);
type SelectVariant = keyof typeof SelectVariants;

export { SelectVariants, type SelectVariant };

// --- STYLES ---

export const selectStyles = {
	container: cn(),
	label: cn(),
	trigger: cn(),
	triggerStyled: cn(
		"border-olive-200 bg-olive-100",
		"focus:outline-olive-500 data-popup-open:outline-olive-500",
		"data-disabled:text-black",
	),
	value: cn(),
	icon: cn(),
	popup: cn("border-olive-400 bg-white shadow-md shadow-olive-400"),
	item: cn("text-black", "data-highlighted:bg-olive-200 data-selected:bg-olive-300"),
};
