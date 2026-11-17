// Behaviors that run in the viewer when the marker of an object or a group is clicked (see
// docs/specs/object-actions.md). They change nothing in the editor's 3D view.

// Side of the hinge, in the sheet's own (unrotated) frame, or in the world frame for a group
export type DoorOpeningDirection = "bottom" | "left" | "right" | "top";

export type OpenDoorAction = {
	type: "open-door";
	direction: DoorOpeningDirection;
};

// Only for groups with a telescopic rail: the group slides out along the rail by the rail's width
type OpenDrawerAction = {
	type: "open-drawer";
};

export type SceneAction = OpenDoorAction | OpenDrawerAction;

export type SceneActionType = SceneAction["type"];
