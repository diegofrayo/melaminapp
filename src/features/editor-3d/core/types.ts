// NOTE: All distances in the scene document are in millimeters
export type Vector3 = {
	x: number;
	y: number;
	z: number;
};

export type SceneObjectBase<TType extends string, TProps> = {
	id: string;
	name: string;
	type: TType;
	props: TProps;

	// Center of the object, in millimeters
	position: Vector3;

	// Rotation in degrees, expected in multiples of 90
	rotation: Vector3;

	// Group (piece of furniture) the object belongs to, if any
	groupId: string | null;
};

export type AxisAlignedBox = {
	min: Vector3;
	max: Vector3;
};

export type Axis = keyof Vector3;
