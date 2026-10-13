import { useId, useState } from "react";
import { NumberField } from "@base-ui/react/number-field";

import Paragraph from "./paragraph";

// NOTE: These interactions update the value immediately. Typing only updates it on blur or Enter,
//       so intermediate values (e.g. "6" while typing "600") don't affect the scene.
const LIVE_CHANGE_REASONS = new Set<NumberField.Root.ChangeEventReason>([
	"keyboard",
	"increment-press",
	"decrement-press",
	"wheel",
	"scrub",
]);

type NumberInputProps = {
	// Required props
	label: string;
	// NOTE: `null` leaves the input empty (e.g. when several objects with different values are selected)
	value: number | null;

	// Optional props
	// NOTE: Returns a short text shown below the input (e.g. the value in another unit)
	formatHint?: (value: number) => string;
	min?: number;
	step?: number;
	unit?: string;

	// Event handlers
	onValueChange: (value: number) => void;
};

function NumberInput({
	label,
	value,
	min,
	step = 1,
	unit,
	formatHint,
	onValueChange,
}: NumberInputProps): React.ReactElement {
	// --- HOOKS ---
	const inputId = useId();

	// --- STATES & REFS ---
	const [draftValue, setDraftValue] = useState<number | null>(value);
	const [syncedValue, setSyncedValue] = useState(value);

	// --- COMPUTED STATES ---
	// NOTE: Resets the draft when the value changes from outside (e.g. dragging the object in 3D)
	if (value !== syncedValue) {
		setSyncedValue(value);
		setDraftValue(value);
	}

	// NOTE: Uses the draft so the hint follows what is being typed
	const hintValue = draftValue ?? value;
	const hint = formatHint === undefined || hintValue === null ? null : formatHint(hintValue);

	// --- HANDLERS ---
	function handleValueChange(
		newValue: number | null,
		eventDetails: NumberField.Root.ChangeEventDetails,
	): void {
		setDraftValue(newValue);

		if (newValue !== null && LIVE_CHANGE_REASONS.has(eventDetails.reason)) {
			onValueChange(newValue);
		}
	}

	function handleValueCommitted(newValue: number | null): void {
		if (newValue === null) {
			setDraftValue(value);
			return;
		}

		if (newValue !== value) onValueChange(newValue);
	}

	// NOTE: Base UI only commits the typed value on blur, so Enter applies it here while keeping
	//       the focus on the input
	function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
		if (event.key !== "Enter" || draftValue === null) return;

		const newValue = min === undefined ? draftValue : Math.max(min, draftValue);

		if (newValue !== value) onValueChange(newValue);
	}

	return (
		<NumberField.Root
			className="flex min-w-0 flex-col"
			format={{ maximumFractionDigits: 1 }}
			largeStep={step * 10}
			step={step}
			value={draftValue}
			{...(min === undefined ? {} : { min })}
			onValueChange={handleValueChange}
			onValueCommitted={handleValueCommitted}
		>
			<NumberField.ScrubArea className="cursor-ew-resize select-none">
				<label
					className="cursor-ew-resize text-xs text-neutral-500"
					htmlFor={inputId}
				>
					{label}
				</label>
			</NumberField.ScrubArea>
			<NumberField.Group className="mt-1 flex h-8 items-center rounded-md border border-neutral-300 bg-white focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500">
				<NumberField.Input
					className="w-full min-w-0 bg-transparent px-2 text-sm tabular-nums outline-none"
					id={inputId}
					onKeyDown={handleInputKeyDown}
				/>
				{unit !== undefined && <span className="pr-2 text-xs text-neutral-400">{unit}</span>}
			</NumberField.Group>
			{hint !== null && (
				<Paragraph className="mt-0.5 ml-auto pr-1 text-2xs text-neutral-400 tabular-nums">
					{hint}
				</Paragraph>
			)}
		</NumberField.Root>
	);
}

export default NumberInput;
