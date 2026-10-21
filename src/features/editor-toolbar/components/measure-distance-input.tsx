import { useId, useState } from "react";
import { Input } from "@base-ui/react/input";
import { useIntlayer } from "next-intlayer";

import { editorCommands } from "~/features/editor-3d";

// Distance (in millimeters) of the measurement in progress of the "Medir" tool. While it holds a valid
// distance, the measurement uses it instead of the distance to the pointer (along the dominant axis,
// toward the pointer). Enter creates the guide line and Esc cancels the measurement.
// NOTE: The editor shortcuts ignore the keys pressed in form fields, so it handles Enter and Esc itself
function MeasureDistanceInput(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-bottom-toolbar");
	const inputId = useId();

	// --- STATES & REFS ---
	const [value, setValue] = useState("");

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		setValue(newValue);
		editorCommands.setMeasurementTypedDistance(parseDistance(newValue));
	}

	function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
		if (event.key === "Enter") {
			event.preventDefault();
			editorCommands.completeMeasurement();
		} else if (event.key === "Escape") {
			event.preventDefault();
			editorCommands.cancelMeasurement();
		}
	}

	return (
		<>
			<label
				className="text-xs text-neutral-500"
				htmlFor={inputId}
			>
				{content.measureDistance}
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

export default MeasureDistanceInput;

// --- UTILS ---

// A positive number of millimeters, with a dot or a comma as the decimal separator. `null` when the text
// is empty or isn't one, so the measurement goes back to the distance to the pointer
function parseDistance(text: string): number | null {
	const normalizedText = text.trim().replace(",", ".");
	const distance = Number(normalizedText);

	if (normalizedText === "" || !Number.isFinite(distance) || distance <= 0) return null;

	return distance;
}
