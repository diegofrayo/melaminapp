import type { DoorOpeningDirection, SceneActionType } from "./scene-action.types";

export const SCENE_ACTION_TYPES = [
	"open-door",
	"open-drawer",
] as const satisfies readonly SceneActionType[];

export const DOOR_OPENING_DIRECTIONS = [
	"left",
	"right",
	"top",
	"bottom",
] as const satisfies readonly DoorOpeningDirection[];

export const DEFAULT_DOOR_OPENING_DIRECTION: DoorOpeningDirection = "left";
