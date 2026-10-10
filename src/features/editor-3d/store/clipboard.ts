import type { SceneGroup, SceneObject } from "../objects/scene-object.types";

// Snapshot of the copied objects. It's internal to the editor (not the system clipboard),
// and it's kept even if the original objects are changed or deleted afterwards.
type ClipboardContent = {
	groups: SceneGroup[];
	objects: SceneObject[];

	// Number of times the content was pasted, to place every new paste next to the previous one
	pasteCount: number;
};

let clipboardContent: ClipboardContent | null = null;

export function setClipboardContent(content: Omit<ClipboardContent, "pasteCount">): void {
	clipboardContent = { ...structuredClone(content), pasteCount: 0 };
}

export function getClipboardContent(): ClipboardContent | null {
	return clipboardContent;
}

export function increasePasteCount(): void {
	if (clipboardContent !== null) clipboardContent.pasteCount += 1;
}
