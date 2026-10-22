import { useId, useState } from "react";
import { Input } from "@base-ui/react/input";

type DistanceInputProps = {
	label: string;

	// Event handlers
	// In millimeters, `null` while the text is empty or isn't a positive number
	onDistanceChange: (distance: number | null) => void;
	onEnterPress: () => void;
	onEscapePress: () => void;
};

// Distance (in millimeters) typed in the bottom toolbar for the tool in progress (the measurement of the
// "Medir" tool, the length of a measuring tape being placed), used instead of the distance to the pointer.
// It gets the focus when it mounts.
// NOTE: The editor shortcuts ignore the keys pressed in form fields, so it handles Enter and Esc itself
function DistanceInput({
	label,
	onDistanceChange,
	onEnterPress,
	onEscapePress,
}: DistanceInputProps): React.ReactElement {
	// --- HOOKS ---
	const inputId = useId();

	// --- STATES & REFS ---
	const [value, setValue] = useState("");

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		setValue(newValue);
		onDistanceChange(parseDistance(newValue));
	}

	function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
		if (event.key === "Enter") {
			event.preventDefault();
			onEnterPress();
		} else if (event.key === "Escape") {
			event.preventDefault();
			onEscapePress();
		}
	}

	return (
		<>
			<label
				className="text-xs text-neutral-500"
				htmlFor={inputId}
			>
				{label}
			</label>
			<Input
				autoFocus
				className="h-7 w-24 rounded-md border border-neutral-300 bg-white px-2 text-sm tabular-nums outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
				id={inputId}
				inputMode="decimal"
				type="text"
				value={value}
				onKeyDown={handleKeyDown}
				onValueChange={handleValueChange}
			/>
		</>
	);
}

export default DistanceInput;

// --- UTILS ---

// A positive number of millimeters, with a dot or a comma as the decimal separator. `null` when the text
// is empty or isn't one, so the tool goes back to the distance to the pointer
function parseDistance(text: string): number | null {
	const normalizedText = text.trim().replace(",", ".");
	const distance = Number(normalizedText);

	if (normalizedText === "" || !Number.isFinite(distance) || distance <= 0) return null;

	return distance;
}
