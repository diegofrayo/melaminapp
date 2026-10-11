import { useEffect, useRef } from "react";

const CLOUD_AUTOSAVE_INTERVAL_MS = 5 * 60 * 1000;

type UseCloudAutosaveParams = {
	// Whether the project has unsaved changes and can be saved without asking anything (the user is
	// signed in and the project already exists in Supabase)
	canAutosave: boolean;
	onAutosave: () => void;
};

// Saves the open project in Supabase every 5 minutes while it can be autosaved. The countdown starts
// with the first unsaved change, and stops once the project is saved.
export function useCloudAutosave({ canAutosave, onAutosave }: UseCloudAutosaveParams): void {
	// NOTE: The interval always calls the latest callback, so it isn't restarted on every render
	const onAutosaveRef = useRef<() => void>(onAutosave);

	useEffect(function keepLatestAutosaveCallback() {
		onAutosaveRef.current = onAutosave;
	});

	useEffect(
		function scheduleCloudAutosave() {
			if (!canAutosave) return undefined;

			const intervalId = setInterval(() => {
				onAutosaveRef.current();
			}, CLOUD_AUTOSAVE_INTERVAL_MS);

			return (): void => {
				clearInterval(intervalId);
			};
		},
		[canAutosave],
	);
}
