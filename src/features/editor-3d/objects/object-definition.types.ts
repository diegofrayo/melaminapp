import type { ComponentType } from "react";

import type { IconCatalog } from "~/components/primitive";

import type { Axis, SceneObjectBase, Vector3 } from "../core/types";

export type SceneObjectComponentProps<TObject> = {
	isSelected: boolean;
	object: TObject;
};

export type ObjectInspectorProps<TObject extends SceneObjectBase<string, unknown>> = {
	object: TObject;
	onPropsChange: (props: Partial<TObject["props"]>) => void;
};

export type MultipleObjectsInspectorProps<TObject extends SceneObjectBase<string, unknown>> = {
	objects: TObject[];
	onPropsChange: (props: Partial<TObject["props"]>) => void;
};

// The contract every object type (plugin) must implement to be usable in the editor
export type ObjectDefinition<TObject extends SceneObjectBase<string, unknown>> = {
	type: TObject["type"];
	label: string;
	icon: keyof typeof IconCatalog;

	// Default props used when a new object of this type is added to the scene
	createProps: () => TObject["props"];

	// Size of the object (in millimeters) before applying its rotation
	getSize: (props: TObject["props"]) => Vector3;

	// Inverse of `getSize`: returns the props needed to get the given size (in millimeters)
	setSize: (props: TObject["props"], size: Vector3) => TObject["props"];

	// Local axes that can be resized by dragging the handles in the 3D view
	resizableAxes: Axis[];

	// Whether a double click on the object in the 3D view starts renaming it (e.g. objects that
	// show their name, like texts)
	isRenamedOnDoubleClick?: boolean;

	// Renders the object centered at the origin. Position and rotation are applied by the editor.
	Component: ComponentType<SceneObjectComponentProps<TObject>>;

	// Form fields for the props specific to this object type. Position, rotation and the
	// actions shared by every object (duplicate, delete...) are rendered by the editor panel.
	Inspector: ComponentType<ObjectInspectorProps<TObject>>;

	// Form fields for the props that can be changed on several objects of this type at once (e.g.
	// when selecting multiple objects or a group). The changes are applied to all of them.
	MultipleInspector?: ComponentType<MultipleObjectsInspectorProps<TObject>>;
};
