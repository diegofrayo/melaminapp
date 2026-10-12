import { Select as SelectPrimitive } from "@base-ui/react/select";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";
import { keyMirror } from "@diegofrayo-pkg/utilities/arrays-and-objects";
import { isNonEmptyString } from "@diegofrayo-pkg/validator";

import Box from "../box";
import Icon from "../icon";
import { IconCatalog } from "../icon/icon-catalog";
import { selectStyles } from "./select.styles";

// --- PROPS & TYPES ---

const VARIANTS = keyMirror(["UNSTYLED", "STYLED"]);
type Variant = keyof typeof VARIANTS;
type SelectProps<Value extends string, Multiple extends boolean = false> = {
	children: ReactTypes.Children;
	variant?: Variant;
	id: string;
	className?: string;
	multiple?: Multiple;
	defaultValue?: Multiple extends true ? Array<Value> : Value;
	value?: Multiple extends true ? Array<Value> : Value;
	disabled?: boolean;
	formattedValue?: string;
	componentProps?: {
		label?: string;
	};
	containerProps?: ReactTypes.DOM.HTMLElementAttributes["div"];
	labelProps?: ReactTypes.DOM.HTMLElementAttributes["div"];
	onValueChange?: (value: Multiple extends true ? Array<Value> : Value) => void;
};

// --- COMPONENT DEFINITION ---

function Select<Value extends string = string, Multiple extends boolean = false>({
	children,
	variant = VARIANTS.UNSTYLED,
	id,
	className = "",
	multiple,
	defaultValue,
	formattedValue,
	value,
	disabled,
	componentProps: { label = "" } = {},
	containerProps = {},
	labelProps = {},
	onValueChange,
}: SelectProps<Value, Multiple>): ReactTypes.JSXElement {
	// --- COMPUTED STATES ---
	const isStyledVariant = variant === VARIANTS.STYLED;

	// --- STYLES ---
	const classes = {
		container: cn(
			`dr-select dr-select--${variant.toLowerCase()}`,
			selectStyles.container,
			containerProps.className,
		),
		label: cn("mb-1 block cursor-pointer text-base font-bold", selectStyles.label, labelProps.className),
		trigger: cn(
			"flex w-full cursor-pointer items-center justify-between gap-2 text-left text-sm",
			"data-disabled:pointer-events-none data-disabled:opacity-40",
			selectStyles.trigger,
			isStyledVariant &&
				cn(
					"h-9 rounded-md border px-2",
					"focus:rounded-md focus:outline-1",
					"data-popup-open:rounded-md data-popup-open:outline-1",
					"data-disabled:opacity-40",
					selectStyles.triggerStyled,
				),
			className,
		),
		icon: cn("flex items-center text-inherit", selectStyles.icon),
		value: cn("truncate", selectStyles.value),
		popup: cn(
			"z-50 max-h-[min(var(--available-height),20rem)] w-(--anchor-width) overflow-y-auto border",
			selectStyles.popup,
		),
	};

	// --- COMPUTED STATES ---
	const displayValue =
		formattedValue || (Array.isArray(value) ? `${value[0]} +${value.length - 1}` : value);

	// --- HANDLERS ---
	function handleValueChange(newValue: (Multiple extends true ? Array<Value> : Value) | null): void {
		if (newValue === null) return;

		onValueChange?.(newValue);
	}

	return (
		<SelectPrimitive.Root<Value, Multiple>
			id={id}
			multiple={multiple}
			defaultValue={defaultValue}
			value={value}
			disabled={disabled}
			onValueChange={handleValueChange}
		>
			<Box
				{...containerProps}
				className={classes.container}
			>
				{isNonEmptyString(label) ? (
					<SelectPrimitive.Label
						{...labelProps}
						className={classes.label}
					>
						{label}
					</SelectPrimitive.Label>
				) : null}

				<SelectPrimitive.Trigger className={classes.trigger}>
					<SelectPrimitive.Value className={classes.value}>{displayValue}</SelectPrimitive.Value>
					<SelectPrimitive.Icon className={classes.icon}>
						<Icon name={IconCatalog.CHEVRON_DOWN} />
					</SelectPrimitive.Icon>
				</SelectPrimitive.Trigger>

				<SelectPrimitive.Portal>
					<SelectPrimitive.Positioner
						side="bottom"
						align="start"
						sideOffset={4}
						alignItemWithTrigger={false}
					>
						<SelectPrimitive.Popup className={classes.popup}>
							<SelectPrimitive.List>{children}</SelectPrimitive.List>
						</SelectPrimitive.Popup>
					</SelectPrimitive.Positioner>
				</SelectPrimitive.Portal>
			</Box>
		</SelectPrimitive.Root>
	);
}

Select.variant = VARIANTS;

export default Select;

// --- COMPONENTS ---

Select.Item = function SelectItem({
	children,
	value,
	className,
	...rest
}: {
	children: ReactTypes.Children;
	value: string;
	className?: string;
} & Omit<ReactTypes.DOM.HTMLElementAttributes["div"], "children" | "value">): ReactTypes.JSXElement {
	// --- STYLES ---
	const classes = {
		item: cn("flex cursor-pointer items-center gap-1 px-2 py-1 text-base", selectStyles.item, className),
	};

	return (
		<SelectPrimitive.Item
			value={value}
			className={classes.item}
			{...rest}
		>
			<SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
		</SelectPrimitive.Item>
	);
};
