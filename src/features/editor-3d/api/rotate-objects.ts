import * as THREE from "three";

import { translateBox } from "../core/bounds";
import { rotateQuarterTurn } from "../core/rotation";
import type { Axis, Vector3 } from "../core/types";
import { getObjectBox } from "../objects/registry";
import type { SceneObject } from "../objects/scene-object.types";
import { getObjectsBox } from "./utils";

const QUARTER_TURN_RADIANS = Math.PI / 2;
const AXIS_VECTORS: Record<Axis, THREE.Vector3> = {
	x: new THREE.Vector3(1, 0, 0),
	y: new THREE.Vector3(0, 1, 0),
	z: new THREE.Vector3(0, 0, 1),
};

type RotateObjectsParams = {
	axis: Axis;
	direction: 1 | -1;
	objects: SceneObject[];
};

// Rotates a set of objects 90° as a single piece around a world axis. The min corner of the set
// stays in place, like when rotating a single object.
export function rotateObjects({ axis, direction, objects }: RotateObjectsParams): SceneObject[] {
	if (objects.length === 1) {
		return objects.map((object) => ({
			...object,
			rotation: rotateQuarterTurn({ axis, direction, rotation: object.rotation }),
		}));
	}

	const box = getObjectsBox(objects);
	const pivot = new THREE.Vector3(
		(box.min.x + box.max.x) / 2,
		(box.min.y + box.max.y) / 2,
		(box.min.z + box.max.z) / 2,
	);
	const turn = new THREE.Quaternion().setFromAxisAngle(
		AXIS_VECTORS[axis],
		QUARTER_TURN_RADIANS * direction,
	);
	const rotatedObjects = objects.map((object) => ({
		...object,
		position: toVector3(
			new THREE.Vector3(object.position.x, object.position.y, object.position.z)
				.sub(pivot)
				.applyQuaternion(turn)
				.add(pivot),
		),
		rotation: composeRotation({ rotation: object.rotation, turn }),
	}));
	const rotatedBox = getObjectsBox(rotatedObjects);
	const offset = {
		x: box.min.x - rotatedBox.min.x,
		y: box.min.y - rotatedBox.min.y,
		z: box.min.z - rotatedBox.min.z,
	};

	return rotatedObjects.map((object) => {
		const { min, max } = translateBox(getObjectBox(object), offset);

		return {
			...object,
			position: roundVector({ x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2 }),
		};
	});
}

// --- UTILS ---

type ComposeRotationParams = {
	rotation: Vector3;
	turn: THREE.Quaternion;
};

// Applies a world rotation on top of the object's rotation, and converts it back to Euler angles
// rounded to multiples of 90°, the only rotations the editor supports
function composeRotation({ rotation, turn }: ComposeRotationParams): Vector3 {
	const current = new THREE.Quaternion().setFromEuler(
		new THREE.Euler(
			THREE.MathUtils.degToRad(rotation.x),
			THREE.MathUtils.degToRad(rotation.y),
			THREE.MathUtils.degToRad(rotation.z),
		),
	);
	const euler = new THREE.Euler().setFromQuaternion(current.premultiply(turn));

	return {
		x: toQuarterTurnDegrees(euler.x),
		y: toQuarterTurnDegrees(euler.y),
		z: toQuarterTurnDegrees(euler.z),
	};
}

function toQuarterTurnDegrees(radians: number): number {
	const degrees = Math.round(THREE.MathUtils.radToDeg(radians) / 90) * 90;

	return ((degrees % 360) + 360) % 360;
}

function toVector3(vector: THREE.Vector3): Vector3 {
	return { x: vector.x, y: vector.y, z: vector.z };
}

// NOTE: Removes the floating point noise introduced by the rotation
function roundVector(vector: Vector3): Vector3 {
	const round = (value: number): number => Math.round(value * 1000) / 1000;

	return { x: round(vector.x), y: round(vector.y), z: round(vector.z) };
}
