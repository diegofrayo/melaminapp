import { useId } from "react";
import { Input } from "@base-ui/react/input";

type TextInputProps = {
	// Required props
	label: string;
	value: string;

	// Optional props
	type?: "email" | "text";

	// Event handlers
	onValueChange: (value: string) => void;
};

function TextInput({ label, value, type = "text", onValueChange }: TextInputProps): React.ReactElement {
	// --- HOOKS ---
	const inputId = useId();

	// --- HANDLERS ---
	function handleValueChange(newValue: string): void {
		onValueChange(newValue);
	}

	return (
		<div className="flex min-w-0 flex-col gap-1">
			<label
				className="text-xs text-neutral-500"
				htmlFor={inputId}
			>
				{label}
			</label>
			<Input
				className="h-8 rounded-md border border-neutral-300 bg-white px-2 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
				id={inputId}
				type={type}
				value={value}
				onValueChange={handleValueChange}
			/>
		</div>
	);
}

export default TextInput;
