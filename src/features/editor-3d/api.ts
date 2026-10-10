import { getSpawnPosition } from "./core/placement";
import { getObjectBox, getObjectDefinition } from "./objects/registry";
import type { SceneObject, SceneObjectType } from "./objects/scene-object.types";
import { useEditorStore } from "./store/editor-store";

// --- COMMANDS ---

export const editorCommands = {
	addObject(type: SceneObjectType): void {
		const { objects } = useEditorStore.getState();
		const definition = getObjectDefinition(type);
		const props = definition.createProps();
		const sameTypeCount = objects.filter((object) => object.type === type).length;
		const newObject: SceneObject = {
			id: crypto.randomUUID(),
			name: `${definition.label} ${sameTypeCount + 1}`,
			type,
			props,
			position: getSpawnPosition({
				existingBoxes: objects.map(getObjectBox),
				size: definition.getSize(props),
			}),
			rotation: { x: 0, y: 0, z: 0 },
		};

		useEditorStore.setState({ objects: [...objects, newObject], selectedObjectId: newObject.id });
	},

	selectObject(objectId: string): void {
		useEditorStore.setState({ selectedObjectId: objectId });
	},

	clearSelection(): void {
		useEditorStore.setState({ selectedObjectId: null });
	},
};

// --- HOOKS ---

export function useSceneObjects(): SceneObject[] {
	return useEditorStore((state) => state.objects);
}

export function useSelectedObjectId(): string | null {
	return useEditorStore((state) => state.selectedObjectId);
}
