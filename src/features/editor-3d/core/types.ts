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

	// Category (folder of the objects list) of an ungrouped object. Always `null` for grouped objects:
	// they follow their group's category
	categoryId: string | null;

	// Hidden objects are not rendered, can't be clicked in the 3D view and other objects don't snap to them
	isHidden: boolean;
};

export type AxisAlignedBox = {
	min: Vector3;
	max: Vector3;
};

export type Axis = keyof Vector3;
