import { DEFAULT_BOARD_SETTINGS } from "../objects/board-settings";
import { createSceneFile, parseSceneFile } from "../objects/scene-file";
import type { SceneContent } from "../objects/scene-object.types";

// The copied objects are written to the system clipboard as a scene file, so they can be pasted
// into another project (even in another tab). The file has an extra `sourceSceneId` field with the
// scene they were copied from, so a paste knows if it comes from another project. The last content
// is also kept here, to know how many times it was pasted.
type ClipboardContent = SceneContent & {
	text: string;

	// Number of times the content was pasted, to place every new paste next to the previous one
	pasteCount: number;

	// `null` when the text doesn't say it (e.g. it was copied before the field existed)
	sourceSceneId: string | null;
};

let clipboardContent: ClipboardContent | null = null;

type SetClipboardContentParams = {
	document: SceneContent;
	sourceSceneId: string | null;
};

// Returns the text to write to the system clipboard
export function setClipboardContent({ document, sourceSceneId }: SetClipboardContentParams): string {
	// NOTE: The project notes and board settings aren't copied, only the objects
	const text = JSON.stringify(
		{
			...createSceneFile({ ...document, notes: "", boardSettings: DEFAULT_BOARD_SETTINGS }),
			sourceSceneId,
		},
		null,
		2,
	);
	clipboardContent = { ...structuredClone(document), text, pasteCount: 0, sourceSceneId };

	return text;
}

// Returns null if the text (read from the system clipboard) doesn't contain any object
export function readClipboardContent(text: string): ClipboardContent | null {
	if (clipboardContent?.text === text) return clipboardContent;

	try {
		const { categories, groups, objects } = parseSceneFile(text);

		if (objects.length === 0) return null;

		clipboardContent = {
			categories,
			groups,
			objects,
			text,
			pasteCount: 0,
			sourceSceneId: parseSourceSceneId(text),
		};

		return clipboardContent;
	} catch {
		return null;
	}
}

export function increasePasteCount(): void {
	if (clipboardContent !== null) clipboardContent.pasteCount += 1;
}

// --- UTILS ---

// NOTE: The text is already known to be a valid scene file (an object) when this is called
function parseSourceSceneId(text: string): string | null {
	const { sourceSceneId } = JSON.parse(text) as Record<string, unknown>;

	return typeof sourceSceneId === "string" ? sourceSceneId : null;
}
