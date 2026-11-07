import { useEffect, type RefObject } from "react";

type UseSaveShortcutParams = {
	// NOTE: `false` while the editor is mounted but hidden
	isEnabled: boolean;
	saveButtonRef: RefObject<HTMLButtonElement | null>;
};

// Ctrl/⌘ + S clicks the Save button, so it does nothing while the button is disabled
export function useSaveShortcut({ isEnabled, saveButtonRef }: UseSaveShortcutParams): void {
	useEffect(
		function registerSaveShortcut() {
			if (!isEnabled) return undefined;

			function handleKeyDown(event: KeyboardEvent): void {
				if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
					event.preventDefault();
					saveButtonRef.current?.click();
				}
			}

			window.addEventListener("keydown", handleKeyDown);

			return (): void => window.removeEventListener("keydown", handleKeyDown);
		},
		[isEnabled, saveButtonRef],
	);
}
