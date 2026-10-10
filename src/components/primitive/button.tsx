import type { ComponentProps } from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "cnfast";

import cn from "@diegofrayo-pkg/cn";

const buttonVariants = cva(
	"inline-flex cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50",
	{
		variants: {
			variant: {
				primary: "bg-neutral-900 text-white hover:bg-neutral-700",
				ghost: "text-neutral-700 hover:bg-neutral-100",
			},
			size: {
				md: "h-9 px-3",
				sm: "h-8 px-2",
			},
		},
		defaultVariants: {
			variant: "primary",
			size: "md",
		},
	},
);

type ButtonProps = Omit<ComponentProps<typeof BaseButton>, "className"> &
	VariantProps<typeof buttonVariants> & {
		// Optional props
		className?: string;
	};

function Button({ className, size, variant, ...rest }: ButtonProps): React.ReactElement {
	// --- STYLES ---
	const classes = {
		button: cn(buttonVariants({ size, variant }), className),
	};

	return (
		<BaseButton
			className={classes.button}
			{...rest}
		/>
	);
}

export default Button;
