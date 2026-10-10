import type { ComponentType } from "react";

import type { IconCatalog } from "~/components/primitive";

import type { SceneObjectBase, Vector3 } from "../core/types";

export type SceneObjectComponentProps<TObject> = {
	isSelected: boolean;
	object: TObject;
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

	// Renders the object centered at the origin. Position and rotation are applied by the editor.
	Component: ComponentType<SceneObjectComponentProps<TObject>>;
};
