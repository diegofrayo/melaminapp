import { useEffect, useMemo, useState } from "react";

import dataClient from "~/features/data-client";
import {
	editorCommands,
	editorQueries,
	parseSceneDocument,
	useSceneBoardSettings,
	useSceneCategories,
	useSceneGroups,
	useSceneId,
	useSceneNotes,
	useSceneObjects,
} from "~/features/editor-3d";
import { serializeSceneDocument } from "~/features/pages/editor/stores/current-project-store";

import type { TemplateEditorPageTemplate } from "../template-editor.types";

type UseTemplateSceneReturn = {
	hasUnsavedChanges: boolean;
	// Saves the open scene as the template's scene. Rejects when it can't be saved
	save: () => Promise<void>;
};

// Opens the template's scene in the editor and saves it on demand. There's no local draft and no
// autosave: a template only changes for everybody when it's saved on purpose.
// It connects the editor with the data client, so neither knows about the other.
export function useTemplateScene(template: TemplateEditorPageTemplate): UseTemplateSceneReturn {
	// --- HOOKS ---
	const currentSnapshot = useSceneSnapshot();
	const openSceneId = useSceneId();

	// --- STATES & REFS ---
	const [document] = useState(() => parseSceneDocument(template));
	// NOTE: The scene as it was last saved
	const [savedSnapshot, setSavedSnapshot] = useState(() => serializeSceneDocument(document));

	// --- COMPUTED STATES ---
	const sceneId = getTemplateSceneId(template.id);
	// NOTE: Until the effect opens the template, the editor still has the previous scene
	const hasUnsavedChanges = openSceneId === sceneId && currentSnapshot !== savedSnapshot;

	// --- UTILS ---
	// NOTE: The document is read before the request, so the changes made while saving stay unsaved
	async function save(): Promise<void> {
		const savedDocument = editorQueries.getSceneDocument();

		await dataClient.templates.saveScene(template.id, {
			sceneFileContent: editorQueries.exportSceneFile(),
		});
		setSavedSnapshot(serializeSceneDocument(savedDocument));
	}

	// --- EFFECTS ---
	// NOTE: The editor store outlives the page, so the scene is always replaced. Like every project, the
	//       template has its own scene id, so a paste knows when the copies come from another scene
	useEffect(
		function openTemplateScene() {
			editorCommands.restoreScene(document);
			editorCommands.setSceneId(sceneId);
		},
		[document, sceneId],
	);

	return { hasUnsavedChanges, save };
}

// --- UTILS ---

function getTemplateSceneId(templateId: string): string {
	return `template-${templateId}`;
}

// The open scene, serialized like the saved snapshot to compare them
function useSceneSnapshot(): string {
	const categories = useSceneCategories();
	const groups = useSceneGroups();
	const objects = useSceneObjects();
	const notes = useSceneNotes();
	const boardSettings = useSceneBoardSettings();

	return useMemo(
		() => serializeSceneDocument({ categories, groups, objects, notes, boardSettings }),
		[categories, groups, objects, notes, boardSettings],
	);
}
