import { cva } from "class-variance-authority";

import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";

// --- PROPS ---

const ButtonVariants = keyMirror(["UNSTYLED", "PRIMARY", "GHOST"]);
type ButtonVariant = keyof typeof ButtonVariants;

const ButtonSizes = keyMirror(["BASE", "SM"]);
type ButtonSize = keyof typeof ButtonSizes;

export { ButtonVariants, ButtonSizes, type ButtonVariant, type ButtonSize };

// --- STYLES ---

export const buttonStyles = cva(
	"inline-flex cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50",
	{
		variants: {
			disabled: {
				true: "pointer-events-none opacity-50",
			},
			size: {
				[ButtonSizes.BASE]: "h-9 px-3",
				[ButtonSizes.SM]: "h-8 px-2",
			},
			variant: {
				[ButtonVariants.UNSTYLED]: "",
				[ButtonVariants.PRIMARY]: "bg-neutral-900 text-white hover:bg-neutral-700",
				[ButtonVariants.GHOST]: "text-neutral-700 hover:bg-neutral-100",
			},
		},
		compoundVariants: [],
	},
);
