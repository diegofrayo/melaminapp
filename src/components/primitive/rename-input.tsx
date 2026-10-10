import { useEffect, useRef } from "react";

type RenameInputProps = {
	label: string;
	name: string;

	// Event handlers
	onFinish: () => void;
	onRename: (name: string) => void;
};

// Inline text field to rename something in place (e.g. a list item).
// Enter or blur saves the new name, Escape cancels. Empty or unchanged names are ignored.
function RenameInput({ label, name, onFinish, onRename }: RenameInputProps): React.ReactElement {
	// --- STATES & REFS ---
	const inputRef = useRef<HTMLInputElement>(null);
	const isFinishedRef = useRef(false);

	// --- HANDLERS ---
	function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
		if (event.key === "Enter") {
			save(event.currentTarget.value);
		} else if (event.key === "Escape") {
			finish();
		}
	}

	function handleBlur(event: React.FocusEvent<HTMLInputElement>): void {
		save(event.currentTarget.value);
	}

	// --- UTILS ---
	function save(value: string): void {
		const newName = value.trim();

		if (newName !== "" && newName !== name) onRename(newName);
		finish();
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
		<input
			ref={inputRef}
			aria-label={label}
			className="h-8 min-w-0 flex-1 rounded-md border border-sky-500 bg-white px-2 text-sm ring-1 ring-sky-500 outline-none"
			defaultValue={name}
			onBlur={handleBlur}
			onKeyDown={handleKeyDown}
		/>
	);
}

export default RenameInput;
