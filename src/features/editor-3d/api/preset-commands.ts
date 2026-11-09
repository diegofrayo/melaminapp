import type { Vector3 } from "../core/types";
import type { Preset } from "../presets/preset-catalog";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { usePresetThumbnailsStore } from "../store/preset-thumbnails-store";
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

	setPresetThumbnail(presetId: string, imageUrl: string): void {
		usePresetThumbnailsStore.setState({ [presetId]: imageUrl });
	},
};
