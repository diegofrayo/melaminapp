import { isRecord, parseOptionProp } from "../objects/parse-props";
import { DEFAULT_DOOR_OPENING_DIRECTION, DOOR_OPENING_DIRECTIONS } from "./scene-action.constants";
import type { OpenDoorAction, SceneAction } from "./scene-action.types";

// The action of a group read from outside the app: `null` when it's missing or invalid. A door
// without a valid direction gets the default one.
export function parseSceneAction(value: unknown): SceneAction | null {
	if (!isRecord(value)) return null;
	if (value["type"] === "open-drawer") return { type: "open-drawer" };

	return parseOpenDoorAction(value);
}

// The action of a wood sheet: only doors, because drawers are a group action
export function parseOpenDoorAction(value: unknown): OpenDoorAction | null {
	if (!isRecord(value) || value["type"] !== "open-door") return null;

	return {
		type: "open-door",
		direction: parseOptionProp({
			fallback: DEFAULT_DOOR_OPENING_DIRECTION,
			options: DOOR_OPENING_DIRECTIONS,
			value: value["direction"],
		}),
	};
}
