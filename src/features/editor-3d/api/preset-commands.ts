import type { Vector3 } from "../core/types";
import { createPreset, type Preset, type PresetSource } from "../presets/preset-catalog";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { usePresetThumbnailsStore } from "../store/preset-thumbnails-store";
import { usePresetsStore } from "../store/presets-store";
import { createObjectCopies } from "./copy-objects";

type InsertPresetParams = {
	// In millimeters: how far the objects move from where the preset's file has them
	offset: Vector3;
	preset: Preset;
};

export const presetCommands = {
	// Adds new copies of the objects and groups of the preset (one undo step) at the root of the objects
	// list. The new objects become the selection
	insertPreset({ offset, preset }: InsertPresetParams): void {
		const { groups, objects } = useEditorStore.getState();
		const { newGroups, newObjects } = createObjectCopies({
			offset,
			sourceGroups: preset.groups,
			sourceObjects: preset.objects,
			targetCategoryIds: [],
		});

		recordChange();
		useEditorStore.setState({
			groups: [...groups, ...newGroups],
			objects: [...objects, ...newObjects],
			selectedObjectIds: newObjects.map(({ id }) => id),
		});
	},

	// Replaces the templates of the "Plantillas" library. The still image of a template whose content
	// changed (or that is gone) is dropped, so it's rendered again.
	// NOTE: Templates without objects (e.g. just created on the "/templates" page) are left out, because
	//       there's nothing to show nor to insert
	setPresets(sources: PresetSource[]): void {
		const previousPresets = usePresetsStore.getState().presets ?? [];
		const presets = sources.map(createPreset).filter(({ objects }) => objects.length > 0);
		const thumbnails = usePresetThumbnailsStore.getState();
		const keptThumbnails = Object.fromEntries(
			Object.entries(thumbnails).filter(([presetId]) => {
				const previous = previousPresets.find(({ id }) => id === presetId);
				const current = presets.find(({ id }) => id === presetId);

				return previous !== undefined && current !== undefined && hasSameContent(previous, current);
			}),
		);

		usePresetThumbnailsStore.setState(keptThumbnails, true);
		usePresetsStore.setState({ presets });
	},

	setPresetThumbnail(presetId: string, imageUrl: string): void {
		usePresetThumbnailsStore.setState({ [presetId]: imageUrl });
	},
};

// --- UTILS ---

function hasSameContent(presetA: Preset, presetB: Preset): boolean {
	return (
		JSON.stringify([presetA.groups, presetA.objects]) ===
		JSON.stringify([presetB.groups, presetB.objects])
	);
}
