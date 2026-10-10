import { useEffect } from "react";

import { editorCommands } from "../api";
import { useEditorStore } from "../store/editor-store";

// Keyboard shortcuts for the editor. They are ignored while typing in a form field.
export function useEditorShortcuts(): void {
	useEffect(function registerEditorShortcuts() {
		function handleKeyDown(event: KeyboardEvent): void {
			if (isTypingInFormField(event.target)) return;

			const { selectedObjectId } = useEditorStore.getState();
			const isModifierPressed = event.metaKey || event.ctrlKey;

			if (event.key === "Escape") {
				editorCommands.clearSelection();
				return;
			}

			if (selectedObjectId === null) return;

			if (event.key === "Delete" || event.key === "Backspace") {
				event.preventDefault();
				editorCommands.removeObject(selectedObjectId);
			} else if (isModifierPressed && event.key.toLowerCase() === "d") {
				event.preventDefault();
				editorCommands.duplicateObject(selectedObjectId);
			}
		}

		window.addEventListener("keydown", handleKeyDown);

		return (): void => {
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, []);
}

// --- UTILS ---

function isTypingInFormField(target: EventTarget | null): boolean {
	return (
		target instanceof HTMLElement &&
		(target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName))
	);
}
