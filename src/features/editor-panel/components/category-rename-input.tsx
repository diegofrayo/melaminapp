import { useEffect, useId, useRef, useState } from "react";

import { Box, Paragraph } from "~/components/primitive";

import { useCategoryNameValidation } from "../hooks/use-category-name-validation";

type CategoryRenameInputProps = {
	// Required props
	categoryId: string;
	label: string;
	name: string;

	// Event handlers
	onFinish: () => void;
	onRename: (name: string) => void;
};

type SaveParams = {
	// Enter keeps the field open to show the error, blur closes it discarding the name
	keepOpenOnError: boolean;
	value: string;
};

// Inline text field to rename a category. Like the `RenameInput` primitive, but the name is
// validated (not empty, not used by another category): Enter with an invalid name shows the error
// and keeps the field open, blur discards an invalid name, Escape cancels.
function CategoryRenameInput({
	categoryId,
	label,
	name,
	onFinish,
	onRename,
}: CategoryRenameInputProps): React.ReactElement {
	// --- HOOKS ---
	const validateCategoryName = useCategoryNameValidation();
	const errorId = useId();

	// --- STATES & REFS ---
	const inputRef = useRef<HTMLInputElement>(null);
	const isFinishedRef = useRef<boolean>(false);
	const [error, setError] = useState<string | null>(null);

	// --- COMPUTED STATES ---
	const hasError = error !== null;

	// --- HANDLERS ---
	function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
		if (event.key === "Enter") {
			save({ keepOpenOnError: true, value: event.currentTarget.value });
		} else if (event.key === "Escape") {
			finish();
		}
	}

	function handleBlur(event: React.FocusEvent<HTMLInputElement>): void {
		save({ keepOpenOnError: false, value: event.currentTarget.value });
	}

	function handleChange(): void {
		setError(null);
	}

	// --- UTILS ---
	function save({ keepOpenOnError, value }: SaveParams): void {
		if (isFinishedRef.current) return;

		const newName = value.trim();

		if (newName === name) {
			finish();
			return;
		}

		const validationError = validateCategoryName({ categoryId, name: newName });

		if (validationError === null) {
			onRename(newName);
			finish();
		} else if (keepOpenOnError) {
			setError(validationError);
		} else {
			finish();
		}
	}

	// NOTE: Pressing Enter or Escape unmounts the input, which fires a blur too. The ref makes sure
	//       the rename is only applied once.
	function finish(): void {
		if (isFinishedRef.current) return;

		isFinishedRef.current = true;
		onFinish();
	}

	// --- EFFECTS ---
	useEffect(function focusAndSelectName() {
		inputRef.current?.focus();
		inputRef.current?.select();
	}, []);

	return (
		<Box className="flex min-w-0 flex-1 flex-col gap-0.5">
			<input
				ref={inputRef}
				aria-describedby={hasError ? errorId : undefined}
				aria-invalid={hasError}
				aria-label={label}
				className="h-8 min-w-0 rounded-md border border-sky-500 bg-white px-2 text-sm ring-1 ring-sky-500 outline-none aria-invalid:border-red-500 aria-invalid:ring-red-500"
				defaultValue={name}
				onBlur={handleBlur}
				onChange={handleChange}
				onKeyDown={handleKeyDown}
			/>
			{hasError && (
				<Paragraph
					className="text-xs text-red-600"
					id={errorId}
					role="alert"
				>
					{error}
				</Paragraph>
			)}
		</Box>
	);
}

export default CategoryRenameInput;
