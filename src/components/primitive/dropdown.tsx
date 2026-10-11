"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";
import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";

// --- PROPS & TYPES ---

type DropdownProps = {
	children: ReactTypes.Children;
};

// --- COMPONENT DEFINITION ---

function Dropdown({ children }: DropdownProps): ReactTypes.JSXElement {
	return <MenuPrimitive.Root>{children}</MenuPrimitive.Root>;
}

export default Dropdown;

// --- COMPONENTS ---

type DropdownTriggerProps = ReactTypes.DOM.HTMLElementAttributes["button"];

Dropdown.Trigger = function DropdownTrigger({
	children,
	className = "",
	...rest
}: DropdownTriggerProps): ReactTypes.JSXElement {
	return (
		<MenuPrimitive.Trigger
			className={cn(
				"text-foreground hover:bg-surface flex shrink-0 items-center justify-center rounded-full",
				className,
			)}
			{...rest}
		>
			{children}
		</MenuPrimitive.Trigger>
	);
};

type DropdownPopupProps = {
	children: ReactTypes.Children;
	align?: "start" | "center" | "end";
	sideOffset?: number;
};

Dropdown.Popup = function DropdownPopup({
	children,
	align = "end",
	sideOffset = 8,
}: DropdownPopupProps): ReactTypes.JSXElement {
	return (
		<MenuPrimitive.Portal>
			<MenuPrimitive.Positioner
				className="z-50 outline-hidden"
				align={align}
				sideOffset={sideOffset}
			>
				<MenuPrimitive.Popup
					className={cn(
						"bg-background border-border w-56 rounded-lg border py-1 shadow-lg outline-hidden",
						"transition-[transform,opacity] duration-150 ease-out",
						"data-ending-style:scale-95 data-ending-style:opacity-0",
						"data-starting-style:scale-95 data-starting-style:opacity-0",
					)}
				>
					{children}
				</MenuPrimitive.Popup>
			</MenuPrimitive.Positioner>
		</MenuPrimitive.Portal>
	);
};

const DropdownItemVariant = keyMirror(["DEFAULT", "DANGER"]);

type DropdownItemVariant = keyof typeof DropdownItemVariant;

type DropdownItemProps = {
	children: ReactTypes.Children;
	variant?: DropdownItemVariant;
	className?: string;
	onClick?: () => void;
};

Dropdown.Item = function DropdownItem({
	children,
	variant = DropdownItemVariant.DEFAULT,
	className = "",
	onClick,
}: DropdownItemProps): ReactTypes.JSXElement {
	// --- COMPUTED STATES ---
	const isDangerVariant = variant === DropdownItemVariant.DANGER;

	return (
		<MenuPrimitive.Item
			className={cn(
				"flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm outline-hidden",
				"data-highlighted:bg-surface",
				isDangerVariant && "text-danger-foreground",
				className,
			)}
			onClick={onClick}
		>
			{children}
		</MenuPrimitive.Item>
	);
};

Dropdown.ItemVariant = DropdownItemVariant;
