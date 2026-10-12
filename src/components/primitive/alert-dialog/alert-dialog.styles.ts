import cn from "@diegofrayo-pkg/cn";

export const alertDialogStyles = {
	backdrop: cn("bg-neutral-900/60 backdrop-blur-sm"),
	popup: cn(),
	popupInner: cn("rounded-lg border border-neutral-200 bg-white shadow-lg"),
	title: cn("font-semibold text-neutral-900"),
	description: cn("text-neutral-600"),
	actions: cn(),
	cancelButton: cn("border border-neutral-300 text-neutral-700 hover:bg-neutral-100"),
	confirmButton: cn("bg-neutral-900 text-white hover:bg-neutral-700"),
};
