import { getAxisAlignedBox } from "../core/bounds";
import type { AxisAlignedBox } from "../core/types";
import type { ObjectDefinition } from "./object-definition.types";
import type { SceneObject, SceneObjectType } from "./scene-object.types";
import woodSheetDefinition from "./wood-sheet/wood-sheet.definition";

type ObjectRegistry = {
	[TType in SceneObjectType]: ObjectDefinition<Extract<SceneObject, { type: TType }>>;
};

// NOTE: Register every new object type here
const objectRegistry: ObjectRegistry = {
	"wood-sheet": woodSheetDefinition,
};

export function getObjectDefinition(type: SceneObjectType): ObjectDefinition<SceneObject> {
	// NOTE: When a second object type is registered, TypeScript won't be able to correlate the union
	//       with its matching definition. The `ObjectRegistry` type already guarantees they match, so
	//       it's safe to cast this value with `as unknown as ObjectDefinition<SceneObject>`
	return objectRegistry[type];
}

export function getObjectDefinitions(): ObjectDefinition<SceneObject>[] {
	return (Object.keys(objectRegistry) as SceneObjectType[]).map(getObjectDefinition);
}

export function getObjectBox(object: SceneObject): AxisAlignedBox {
	const size = getObjectDefinition(object.type).getSize(object.props);

	return getAxisAlignedBox({ position: object.position, rotation: object.rotation, size });
}
