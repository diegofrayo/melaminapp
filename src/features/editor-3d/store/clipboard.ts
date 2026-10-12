import { parseSceneFile, serializeSceneFile } from "../objects/scene-file";
import type { SceneDocument } from "../objects/scene-object.types";

// The copied objects are written to the system clipboard as a scene file, so they can be pasted
// into another project (even in another tab). The last content is also kept here, to know how many
// times it was pasted.
type ClipboardContent = SceneDocument & {
	text: string;

	// Number of times the content was pasted, to place every new paste next to the previous one
	pasteCount: number;
};

let clipboardContent: ClipboardContent | null = null;

// Returns the text to write to the system clipboard
export function setClipboardContent(content: SceneDocument): string {
	const text = serializeSceneFile(content);
	clipboardContent = { ...structuredClone(content), text, pasteCount: 0 };

	return text;
}

// Returns null if the text (read from the system clipboard) doesn't contain any object
export function readClipboardContent(text: string): ClipboardContent | null {
	if (clipboardContent?.text === text) return clipboardContent;

	try {
		const content = parseSceneFile(text);

		if (content.objects.length === 0) return null;

		clipboardContent = { ...content, text, pasteCount: 0 };

		return clipboardContent;
	} catch {
		return null;
	}
}

export function increasePasteCount(): void {
	if (clipboardContent !== null) clipboardContent.pasteCount += 1;
}
