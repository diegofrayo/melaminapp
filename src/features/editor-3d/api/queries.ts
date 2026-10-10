import type { AxisAlignedBox } from "../core/types";
import { getObjectBox } from "../objects/registry";
import { serializeSceneFile } from "../objects/scene-file";
import type { SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";

type GetObjectBoxesParams = {
	excludeObjectId: string;
};

export const editorQueries = {
	getObjectBoxes({ excludeObjectId }: GetObjectBoxesParams): AxisAlignedBox[] {
		return useEditorStore
			.getState()
			.objects.filter((object) => object.id !== excludeObjectId)
			.map(getObjectBox);
	},

	exportSceneFile(): string {
		return serializeSceneFile(useEditorStore.getState().objects);
	},

	// Calls the listener every time the objects of the scene change. Returns the unsubscribe function.
	subscribeToSceneObjects(listener: (objects: SceneObject[]) => void): () => void {
		return useEditorStore.subscribe((state, previousState) => {
			if (state.objects !== previousState.objects) listener(state.objects);
		});
	},
};
