import { useEffect } from "react";

// While `isEnabled`, the browser asks for confirmation before leaving or reloading the page
export function useLeaveConfirmation(isEnabled: boolean): void {
	useEffect(
		function registerLeaveConfirmation() {
			if (!isEnabled) return undefined;

			function handleBeforeUnload(event: BeforeUnloadEvent): void {
				event.preventDefault();
			}

			window.addEventListener("beforeunload", handleBeforeUnload);

			return (): void => window.removeEventListener("beforeunload", handleBeforeUnload);
		},
		[isEnabled],
	);
}
