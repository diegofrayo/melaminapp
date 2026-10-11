import { useId } from "react";
import { Input } from "@base-ui/react/input";

type ColorInputProps = {
	// Required props
	label: string;
	value: string;

	// Event handlers
	onValueChange: (value: string) => void;
};

function ColorInput({ label, value, onValueChange }: ColorInputProps): React.ReactElement {
	// --- HOOKS ---
	const inputId = useId();

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		onValueChange(newValue);
	}

	return (
		<div className="flex min-w-0 flex-col justify-end gap-1">
			<label
				className="text-xs text-neutral-500"
				htmlFor={inputId}
			>
				{label}
			</label>
			<Input
				className="h-8 w-full cursor-pointer rounded-md border border-neutral-300 bg-white p-1 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
				id={inputId}
				type="color"
				value={value}
				onValueChange={handleValueChange}
			/>
		</div>
	);
}

export default ColorInput;
