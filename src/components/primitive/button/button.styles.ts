import { cva } from "class-variance-authority";

import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";

// --- PROPS ---

const ButtonVariant = keyMirror(["UNSTYLED", "PRIMARY", "GHOST"]);
type ButtonVariant = keyof typeof ButtonVariant;

const ButtonSize = keyMirror(["BASE", "SM"]);
type ButtonSize = keyof typeof ButtonSize;

export { ButtonVariant, ButtonSize };

// --- STYLES ---

export const buttonStyles = cva(
	"inline-flex cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50",
	{
		variants: {
			disabled: {
				true: "pointer-events-none opacity-50",
			},
			size: {
				[ButtonSize.BASE]: "h-9 px-3",
				[ButtonSize.SM]: "h-8 px-2",
			},
			variant: {
				[ButtonVariant.UNSTYLED]: "",
				[ButtonVariant.PRIMARY]: "bg-neutral-900 text-white hover:bg-neutral-700",
				[ButtonVariant.GHOST]: "text-neutral-700 hover:bg-neutral-100",
			},
		},
		compoundVariants: [],
	},
);
