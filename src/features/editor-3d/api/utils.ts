import { getPositionFromCorner, getUnionBox } from "../core/bounds";
import type { AxisAlignedBox } from "../core/types";
import { getObjectBox, getObjectDefinition } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";

export function updateObjects(objectIds: string[], updater: (object: SceneObject) => SceneObject): void {
	useEditorStore.setState((state) => ({
		objects: state.objects.map((object) => (objectIds.includes(object.id) ? updater(object) : object)),
	}));
}

export function getObjectsByIds(objectIds: string[]): SceneObject[] {
	return useEditorStore.getState().objects.filter((object) => objectIds.includes(object.id));
}

export function getObjectsBox(objects: SceneObject[]): AxisAlignedBox {
	return getUnionBox(objects.map(getObjectBox));
}

type CreateUniqueNameParams = {
	label: string;
	usedNames: string[];
};

// Returns "{label} {n}" with the lowest `n` not used yet, e.g. "Wood sheet 3"
export function createUniqueName({ label, usedNames }: CreateUniqueNameParams): string {
	let index = 1;

	while (usedNames.includes(`${label} ${index}`)) index += 1;

	return `${label} ${index}`;
}

type KeepCornerInPlaceParams = {
	next: SceneObject;
	previous: SceneObject;
};

export function keepCornerInPlace({ next, previous }: KeepCornerInPlaceParams): SceneObject {
	const corner = getObjectBox(previous).min;
	const size = getObjectDefinition(next.type).getSize(next.props);

	return { ...next, position: getPositionFromCorner({ corner, rotation: next.rotation, size }) };
}
