import { Select as SelectPrimitive } from "@base-ui/react/select";

import cn from "@diegofrayo-pkg/cn";
import type ReactTypes from "@diegofrayo-pkg/types/react";
import { isNonEmptyString } from "@diegofrayo-pkg/validator";

import Box from "../box";
import Icon from "../icon";
import { IconCatalog } from "../icon/icon-catalog";
import InlineText from "../inline-text";
import { selectStyles, SelectVariants, type SelectVariant } from "./select.styles";

// --- PROPS & TYPES ---

type SelectValue<Value extends string, Multiple extends boolean> = Multiple extends true
	? Array<Value>
	: Value;

type SelectProps<Value extends string, Multiple extends boolean = false> = {
	children: ReactTypes.Children;
	id: string;
	className?: string;
	componentProps?: {
		label?: string;
	};
	containerProps?: ReactTypes.DOM.HTMLElementAttributes["div"];
	defaultValue?: SelectValue<Value, Multiple>;
	disabled?: boolean;
	formattedValue?: string;
	labelProps?: ReactTypes.DOM.HTMLElementAttributes["div"];
	multiple?: Multiple;
	value?: SelectValue<Value, Multiple>;
	variant?: SelectVariant;
	onValueChange?: (value: SelectValue<Value, Multiple>) => void;
};

// --- COMPONENT DEFINITION ---

function Select<Value extends string = string, Multiple extends boolean = false>({
	children,
	id,
	className = "",
	componentProps: { label = "" } = {},
	containerProps = {},
	defaultValue,
	disabled,
	formattedValue,
	labelProps = {},
	multiple,
	value,
	variant = SelectVariants.UNSTYLED,
	onValueChange,
}: SelectProps<Value, Multiple>): ReactTypes.JSXElement {
	// --- COMPUTED STATES ---
	const isStyledVariant = variant === SelectVariants.STYLED;
	const hasLabel = isNonEmptyString(label);
	const displayValue =
		formattedValue || (Array.isArray(value) ? `${value[0]} +${value.length - 1}` : value);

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
		// NOTE: The z-index goes on the positioner (the positioned element), so the popup also opens above
		//       a modal (`z-50`, rendered before it)
		positioner: cn("z-50"),
		popup: cn(
			"max-h-[min(var(--available-height),20rem)] w-(--anchor-width) overflow-y-auto border",
			selectStyles.popup,
		),
	};

	// --- HANDLERS ---
	function handleValueChange(newValue: SelectValue<Value, Multiple> | null): void {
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
				{hasLabel && (
					<SelectPrimitive.Label
						{...labelProps}
						className={classes.label}
					>
						<InlineText>{label}</InlineText>
					</SelectPrimitive.Label>
				)}

				<SelectPrimitive.Trigger className={classes.trigger}>
					<SelectPrimitive.Value className={classes.value}>{displayValue}</SelectPrimitive.Value>
					<SelectPrimitive.Icon className={classes.icon}>
						<Icon name={IconCatalog.CHEVRON_DOWN} />
					</SelectPrimitive.Icon>
				</SelectPrimitive.Trigger>

				<SelectPrimitive.Portal>
					<SelectPrimitive.Positioner
						className={classes.positioner}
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

export default Select;

// --- COMPONENTS ---

type SelectItemProps = Omit<ReactTypes.DOM.HTMLElementAttributes["div"], "children" | "value"> & {
	children: ReactTypes.Children;
	value: string;
	className?: string;
};

Select.Item = function SelectItem({
	children,
	value,
	className,
	...rest
}: SelectItemProps): ReactTypes.JSXElement {
	// --- STYLES ---
	const classes = {
		item: cn(
			"dr-select__item",
			"flex cursor-pointer items-center gap-1 px-2 py-1 text-base",
			selectStyles.item,
			className,
		),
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
