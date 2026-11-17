import { useId } from "react";

import { Box } from "~/components/primitive";

type WoodSheetTextAreaFieldProps = {
	label: string;
	placeholder: string;
	value: string;

	onValueChange: (value: string) => void;
};

// Free-text field of a single sheet, with its label above (e.g. "Notas" and "Servicios", both used in the
// cutlist). Every keystroke updates the sheet; the history merges consecutive edits of the same prop into
// one undo step (`updateObjectProps` coalesces by prop name).
// NOTE: There's no textarea primitive in `~/components/primitive`, so it uses the native element
function WoodSheetTextAreaField({
	label,
	placeholder,
	value,
	onValueChange,
}: WoodSheetTextAreaFieldProps): React.ReactElement {
	// --- HOOKS ---
	const textareaId = useId();

	// --- HANDLERS ---
	function handleTextareaChange(event: React.ChangeEvent<HTMLTextAreaElement>): void {
		onValueChange(event.target.value);
	}

	return (
		<Box className="flex min-w-0 flex-col gap-1">
			<label
				className="text-xs text-neutral-500"
				htmlFor={textareaId}
			>
				{label}
			</label>
			<textarea
				className="min-h-16 w-full resize-y rounded-md border border-neutral-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
				id={textareaId}
				placeholder={placeholder}
				rows={2}
				value={value}
				onChange={handleTextareaChange}
			/>
		</Box>
	);
}

export default WoodSheetTextAreaField;
