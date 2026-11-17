import type { ComponentType } from "react";

import type { IconCatalog } from "~/components/primitive/icon";

import type { Axis, SceneObjectBase, Vector3 } from "../core/types";

export type SceneObjectComponentProps<TObject> = {
	isSelected: boolean;
	// Whether the objects being dragged are snapped to this one's snap plane (only guide lines have one)
	isSnapTarget: boolean;
	object: TObject;
};

export type ObjectInspectorProps<TObject extends SceneObjectBase<string, unknown>> = {
	object: TObject;
	onPropsChange: (props: Partial<TObject["props"]>) => void;
};

export type MultipleObjectsInspectorProps<TObject extends SceneObjectBase<string, unknown>> = {
	// Whether the size (width, height...) can be edited when every object has the same size. `false`
	// when the objects are a whole group
	canEditSize: boolean;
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

	// Rotation (in degrees, multiples of 90) of a new object of this type. No rotation when omitted.
	defaultRotation?: Vector3;

	// Size of the object (in millimeters) before applying its rotation
	getSize: (props: TObject["props"]) => Vector3;

	// Inverse of `getSize`: returns the props needed to get the given size (in millimeters)
	setSize: (props: TObject["props"], size: Vector3) => TObject["props"];

	// Local axes that can be resized by dragging the handles in the 3D view
	resizableAxes: Axis[];

	// Local axes along which the object stays still (same size and position) when a set of objects
	// containing it is resized: the rest of the set resizes as if it weren't there. None when omitted
	anchoredAxes?: Axis[];

	// Guides (the guide lines of the "Medir" tool) are created only by their tool and are locked: see
	// "Guide lines" in docs/specs/editor-interactions.md. `false` when omitted
	isGuide?: boolean;

	// Parses the props of an object read from outside the app (a file, a draft, pasted JSON...): returns
	// the props of this type with each missing or invalid one replaced by its `createProps()` default
	// (unknown keys are left out), or `null` to drop the object. See `parse-props.ts` for the helpers
	parseProps: (props: Record<string, unknown>) => TObject["props"] | null;

	// Renders the object centered at the origin. Position and rotation are applied by the editor.
	Component: ComponentType<SceneObjectComponentProps<TObject>>;

	// Form fields for the props specific to this object type. Position, rotation and the
	// actions shared by every object (duplicate, delete...) are rendered by the editor panel.
	Inspector: ComponentType<ObjectInspectorProps<TObject>>;

	// Form fields for the props that can be changed on several objects of this type at once (e.g.
	// when selecting multiple objects or a group). The changes are applied to all of them.
	MultipleInspector?: ComponentType<MultipleObjectsInspectorProps<TObject>>;
};
