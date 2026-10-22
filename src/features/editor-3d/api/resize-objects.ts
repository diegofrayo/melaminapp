import { getAxisMapping, getPositionFromCorner } from "../core/bounds";
import { createStretchMapping } from "../core/stretch";
import type { Axis } from "../core/types";
import { getObjectBox, getObjectDefinition, getResizableWorldAxes } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import { getObjectsBox } from "./utils";

type ResizeObjectsParams = {
	axis: Axis;

	// Where the min face of the objects ends up along the axis. By default the face on the opposite
	// `side` stays in place.
	min?: number | undefined;

	objects: SceneObject[];
	side: 1 | -1;
	size: number;
};

// Resizes a set of objects (e.g. a group) along a world axis, as a single piece. The face on the
// opposite `side` stays in place, unless `min` says where the objects end up. Objects that can't be
// resized along the axis (e.g. the thickness of a wood sheet) keep their size and only move, while
// the rest stretch to fill the new space.
export function resizeObjects({
	axis,
	min: targetMin,
	objects,
	side,
	size,
}: ResizeObjectsParams): SceneObject[] {
	if (objects.length === 0) return objects;

	const objectsBox = getObjectsBox(objects);
	const mapValue = createStretchMapping({
		extent: { min: objectsBox.min[axis], max: objectsBox.max[axis] },
		rigidIntervals: objects
			.filter((object) => !getResizableWorldAxes(object).includes(axis))
			.map(getObjectBox)
			.map((box) => ({ min: box.min[axis], max: box.max[axis] })),
		side,
		size,
	});

	if (mapValue === null) return objects;

	const shift = targetMin === undefined ? 0 : targetMin - mapValue(objectsBox.min[axis]);

	return objects.map((object) => {
		const definition = getObjectDefinition(object.type);
		const box = getObjectBox(object);
		const min = mapValue(box.min[axis]) + shift;
		const props = getResizableWorldAxes(object).includes(axis)
			? definition.setSize(object.props, {
					...definition.getSize(object.props),
					[getAxisMapping(object.rotation)[axis]]: mapValue(box.max[axis]) + shift - min,
				})
			: object.props;

		return {
			...object,
			props,
			position: getPositionFromCorner({
				corner: { ...box.min, [axis]: min },
				rotation: object.rotation,
				size: definition.getSize(props),
			}),
		} as SceneObject;
	});
}
