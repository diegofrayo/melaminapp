"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";

import { tooltipStyles } from "./tooltip.styles";

// --- PROPS & TYPES ---

type TooltipProps = {
	// NOTE: The trigger element itself (e.g. a `Button`), rendered without a wrapper so it keeps its
	//       own props, ref and disabled state
	children: React.ReactElement<Record<string, unknown>>;
	// NOTE: Line breaks (`\n`) start a new line
	content: string;
	side?: "top" | "bottom" | "left" | "right";
};

// --- COMPONENT DEFINITION ---

function Tooltip({ children, content, side = "bottom" }: TooltipProps): ReactTypes.JSXElement {
	// --- STYLES ---
	const classes = {
		positioner: cn("z-50", tooltipStyles.positioner),
		popup: cn(
			"dr-tooltip",
			"max-w-xs rounded px-2 py-1 text-xs whitespace-pre-line",
			"origin-(--transform-origin) transition-[transform,opacity] duration-150 ease-out",
			"data-ending-style:scale-95 data-ending-style:opacity-0",
			"data-starting-style:scale-95 data-starting-style:opacity-0",
			tooltipStyles.popup,
		),
	};

	return (
		<TooltipPrimitive.Root>
			<TooltipPrimitive.Trigger render={children} />
			<TooltipPrimitive.Portal>
				<TooltipPrimitive.Positioner
					className={classes.positioner}
					side={side}
					sideOffset={6}
				>
					<TooltipPrimitive.Popup className={classes.popup}>{content}</TooltipPrimitive.Popup>
				</TooltipPrimitive.Positioner>
			</TooltipPrimitive.Portal>
		</TooltipPrimitive.Root>
	);
}

export default Tooltip;

// --- COMPONENTS ---

type TooltipProviderProps = {
	children: ReactTypes.Children;
};

// NOTE: Shares the open delay between the tooltips inside it, so once one is visible, moving to an
//       adjacent trigger shows its tooltip instantly
Tooltip.Provider = function TooltipProvider({ children }: TooltipProviderProps): ReactTypes.JSXElement {
	return <TooltipPrimitive.Provider delay={300}>{children}</TooltipPrimitive.Provider>;
};
