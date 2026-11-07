import useClientValue from "@diegofrayo-pkg/hooks/use-client-value";

// NOTE: 1024px is the smallest supported viewport (`lg` in Tailwind), see `docs/specs/editor-layout.md`
const EDITOR_MEDIA_QUERY = "(min-width: 1024px)";

// Whether the window is wide enough for the editor. It's `null` until the width is known on the client.
export function useIsEditorSupported(): boolean | null {
	return useClientValue<boolean | null>({ subscribe, getSnapshot, getServerSnapshot });
}

// --- UTILS ---

function subscribe(onStoreChange: () => void): () => void {
	const mediaQueryList = window.matchMedia(EDITOR_MEDIA_QUERY);

	mediaQueryList.addEventListener("change", onStoreChange);

	return (): void => mediaQueryList.removeEventListener("change", onStoreChange);
}

function getSnapshot(): boolean {
	return window.matchMedia(EDITOR_MEDIA_QUERY).matches;
}

function getServerSnapshot(): null {
	return null;
}
