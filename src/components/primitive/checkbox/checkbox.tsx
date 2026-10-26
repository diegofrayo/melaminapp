"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";

import Icon from "../icon";
import { checkboxStyles } from "./checkbox.styles";

// --- PROPS & TYPES ---

type CheckboxProps = {
	checked: boolean;
	label: string;

	// Optional props
	// NOTE: Shown as a dash, e.g. when it stands for several items that don't agree. Clicking it calls
	//       `onCheckedChange(true)`
	indeterminate?: boolean;

	// Event handlers
	onCheckedChange: (checked: boolean) => void;
};

// --- COMPONENT DEFINITION ---

// Checkbox with its label on the right, the whole row being clickable
function Checkbox({
	checked,
	indeterminate = false,
	label,
	onCheckedChange,
}: CheckboxProps): ReactTypes.JSXElement {
	// --- STYLES ---
	const classes = {
		label: cn(
			"dr-checkbox",
			"flex w-fit cursor-pointer items-center gap-2 select-none",
			checkboxStyles.label,
		),
		root: cn(
			"flex size-4 shrink-0 items-center justify-center rounded border outline-none",
			"focus-visible:ring-2 focus-visible:ring-offset-1",
			checkboxStyles.root,
		),
		indicator: cn("flex", checkboxStyles.indicator),
	};

	// --- HANDLERS ---
	function handleCheckedChange(newChecked: boolean): void {
		onCheckedChange(newChecked);
	}

	return (
		<label className={classes.label}>
			<CheckboxPrimitive.Root
				checked={checked}
				className={classes.root}
				indeterminate={indeterminate}
				onCheckedChange={handleCheckedChange}
			>
				<CheckboxPrimitive.Indicator className={classes.indicator}>
					<Icon
						name={indeterminate ? "MINUS" : "CHECK"}
						size={12}
					/>
				</CheckboxPrimitive.Indicator>
			</CheckboxPrimitive.Root>
			{label}
		</label>
	);
}

export default Checkbox;
