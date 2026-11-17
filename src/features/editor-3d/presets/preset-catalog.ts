import { isGuideObject } from "../objects/registry";
import type { SceneContent } from "../objects/scene-object.types";
import { usePresetsStore } from "../store/presets-store";

// A ready-to-use piece of furniture of the "Plantillas" library (a template stored in the backend). Only
// its groups and objects are used, and they're inserted at the root of the objects list (see
// `presetCommands.insertPreset`)
export type Preset = Pick<SceneContent, "groups" | "objects"> & {
	id: string;
	name: string;
};

// A template as the page loads it, with its groups and objects already parsed (`parseSceneDocument`)
export type PresetSource = Preset;

// `null` until the templates are loaded for the first time
function getPresets(): Preset[] | null {
	return usePresetsStore.getState().presets;
}

export function getPreset(presetId: string): Preset | undefined {
	return getPresets()?.find(({ id }) => id === presetId);
}

// Guides are dropped (same as paste)
export function createPreset({ id, name, groups, objects }: PresetSource): Preset {
	return { id, name, groups, objects: objects.filter((object) => !isGuideObject(object)) };
}
