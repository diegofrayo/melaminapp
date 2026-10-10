import type { SceneGroup, SceneObject } from "../objects/scene-object.types";

export type Selection =
	| { kind: "none" }
	| { kind: "object"; object: SceneObject }
	| { kind: "group"; group: SceneGroup; objects: SceneObject[] }
	| { kind: "multiple"; objects: SceneObject[] };

type GetSelectionParams = {
	groups: SceneGroup[];
	objects: SceneObject[];
	selectedObjectIds: string[];
};

// Describes what is selected: nothing, one object, a whole group, or any other set of objects
export function getSelection({ groups, objects, selectedObjectIds }: GetSelectionParams): Selection {
	const selectedObjects = objects.filter((object) => selectedObjectIds.includes(object.id));
	const [firstObject] = selectedObjects;

	if (firstObject === undefined) return { kind: "none" };

	const group = groups.find((groupItem) => groupItem.id === firstObject.groupId);
	const groupObjects = group ? objects.filter((object) => object.groupId === group.id) : [];
	const isWholeGroup =
		group !== undefined &&
		groupObjects.length === selectedObjects.length &&
		selectedObjects.every((object) => object.groupId === group.id);

	if (isWholeGroup) return { kind: "group", group, objects: selectedObjects };
	if (selectedObjects.length === 1) return { kind: "object", object: firstObject };

	return { kind: "multiple", objects: selectedObjects };
}

type GetSelectableIdsParams = {
	object: SceneObject;
	objects: SceneObject[];
};

// Clicking an object that belongs to a group selects the whole group
export function getSelectableIds({ object, objects }: GetSelectableIdsParams): string[] {
	if (object.groupId === null) return [object.id];

	return objects.filter((objectItem) => objectItem.groupId === object.groupId).map(({ id }) => id);
}
