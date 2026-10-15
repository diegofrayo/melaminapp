import type { AxisAlignedBox } from "../core/types";
import { getObjectBox } from "../objects/registry";
import { serializeSceneFile } from "../objects/scene-file";
import type { SceneDocument, SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { useInteractionStore } from "../store/interaction-store";

type GetObjectBoxesParams = {
	excludeObjectIds: string[];
};

export const editorQueries = {
	getObjectBoxes({ excludeObjectIds }: GetObjectBoxesParams): AxisAlignedBox[] {
		return useEditorStore
			.getState()
			.objects.filter((object) => !object.isHidden && !excludeObjectIds.includes(object.id))
			.map(getObjectBox);
	},

	getObjects({ objectIds }: { objectIds: string[] }): SceneObject[] {
		return useEditorStore.getState().objects.filter((object) => objectIds.includes(object.id));
	},

	getVisibleObjects(): SceneObject[] {
		return useEditorStore.getState().objects.filter((object) => !object.isHidden);
	},

	getSelectedObjectIds(): string[] {
		return useEditorStore.getState().selectedObjectIds;
	},

	isMovingModeActive(): boolean {
		return useInteractionStore.getState().isMovingModeActive;
	},

	getSceneDocument(): SceneDocument {
		const { groups, objects } = useEditorStore.getState();

		return { groups, objects };
	},

	exportSceneFile(): string {
		const { groups, objects } = useEditorStore.getState();

		return serializeSceneFile({ groups, objects });
	},

	// Calls the listener every time the scene document changes. Returns the unsubscribe function.
	subscribeToScene(listener: (document: SceneDocument) => void): () => void {
		return useEditorStore.subscribe((state, previousState) => {
			if (state.objects !== previousState.objects || state.groups !== previousState.groups) {
				listener({ groups: state.groups, objects: state.objects });
			}
		});
	},
};
