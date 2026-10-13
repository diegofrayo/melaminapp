"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";
import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";

import { dropdownStyles } from "./dropdown.styles";

// --- PROPS & TYPES ---

type DropdownProps = {
	children: ReactTypes.Children;
	// Controlled mode, e.g. for a menu opened without a trigger (like a context menu)
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
};

// --- COMPONENT DEFINITION ---

function Dropdown({ children, open, onOpenChange }: DropdownProps): ReactTypes.JSXElement {
	return (
		<MenuPrimitive.Root
			{...(open === undefined ? {} : { open })}
			{...(onOpenChange === undefined ? {} : { onOpenChange })}
		>
			{children}
		</MenuPrimitive.Root>
	);
}

export default Dropdown;

// --- COMPONENTS ---

type DropdownTriggerProps = ReactTypes.DOM.HTMLElementAttributes["button"];

Dropdown.Trigger = function DropdownTrigger({
	children,
	className = "",
	...rest
}: DropdownTriggerProps): ReactTypes.JSXElement {
	// --- STYLES ---
	const classes = {
		trigger: cn(
			"flex shrink-0 items-center justify-center rounded-full",
			dropdownStyles.trigger,
			className,
		),
	};

	return (
		<MenuPrimitive.Trigger
			className={classes.trigger}
			{...rest}
		>
			{children}
		</MenuPrimitive.Trigger>
	);
};

// Element or virtual element (e.g. a point of the screen) the popup is positioned against
type DropdownPopupAnchor = Element | { getBoundingClientRect: () => DOMRect };

type DropdownPopupProps = {
	children: ReactTypes.Children;
	align?: "start" | "center" | "end";
	// The trigger when it's omitted
	anchor?: DropdownPopupAnchor;
	sideOffset?: number;
};

Dropdown.Popup = function DropdownPopup({
	children,
	align = "end",
	anchor,
	sideOffset = 8,
}: DropdownPopupProps): ReactTypes.JSXElement {
	// --- STYLES ---
	const classes = {
		positioner: cn("z-50 outline-hidden", dropdownStyles.positioner),
		popup: cn(
			"w-56 rounded-lg border py-1 outline-hidden",
			"transition-[transform,opacity] duration-150 ease-out",
			"data-ending-style:scale-95 data-ending-style:opacity-0",
			"data-starting-style:scale-95 data-starting-style:opacity-0",
			dropdownStyles.popup,
		),
	};

	return (
		<MenuPrimitive.Portal>
			<MenuPrimitive.Positioner
				className={classes.positioner}
				align={align}
				{...(anchor === undefined ? {} : { anchor })}
				sideOffset={sideOffset}
			>
				<MenuPrimitive.Popup className={classes.popup}>{children}</MenuPrimitive.Popup>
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

	// --- STYLES ---
	const classes = {
		item: cn(
			"flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left text-sm outline-hidden",
			dropdownStyles.item,
			isDangerVariant && dropdownStyles.itemDanger,
			className,
		),
	};

	return (
		<MenuPrimitive.Item
			className={classes.item}
			onClick={onClick}
		>
			{children}
		</MenuPrimitive.Item>
	);
};

Dropdown.ItemVariant = DropdownItemVariant;
