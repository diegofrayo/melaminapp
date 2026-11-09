import { getIntlayer } from "intlayer";

import { isGuideObject } from "../objects/registry";
import { parseSceneDocument } from "../objects/scene-file";
import type { SceneContent } from "../objects/scene-object.types";
import cajonBasicoScene from "./data/cajon-basico.json";

// A ready-to-use piece of furniture of the "Plantillas" library. Only its groups and objects are used,
// and they're inserted at the root of the objects list (see `presetCommands.insertPreset`)
export type Preset = Pick<SceneContent, "groups" | "objects"> & {
	id: string;
	name: string;
};

type PresetSource = {
	id: string;
	name: string;
	// A scene exported from the editor. Its categories, notes and board settings are ignored
	scene: Record<string, unknown>;
};

let presets: Preset[] | null = null;

// NOTE: Built on the first call, because parsing needs the object registry, which isn't ready yet while
//       the modules of the editor are being loaded (the object definitions import the `api`, and so on)
export function getPresets(): Preset[] {
	presets ??= getPresetSources().map(({ id, name, scene }) => {
		const { groups, objects } = parseSceneDocument({
			groups: scene["groups"],
			objects: scene["objects"],
		});

		return { id, name, groups, objects: objects.filter((object) => !isGuideObject(object)) };
	});

	return presets;
}

export function getPreset(presetId: string): Preset | undefined {
	return getPresets().find(({ id }) => id === presetId);
}

// --- UTILS ---

// NOTE: To add a preset: its scene file in `data/`, its name in `presets.content.ts` and its entry here
function getPresetSources(): PresetSource[] {
	const names = getIntlayer("editor-presets");

	return [{ id: "cajon-basico", name: names.cajonBasico, scene: cajonBasicoScene }];
}
