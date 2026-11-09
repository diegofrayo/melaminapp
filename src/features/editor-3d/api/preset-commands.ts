import type { Vector3 } from "../core/types";
import type { SceneCategory } from "../objects/scene-object.types";
import type { Preset } from "../presets/preset-catalog";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { usePresetThumbnailsStore } from "../store/preset-thumbnails-store";
import { getCategoryNameError } from "./category-utils";
import { createObjectCopies } from "./copy-objects";

type InsertPresetParams = {
	// In millimeters: how far the objects move from where the preset's file has them
	offset: Vector3;
	preset: Preset;
};

export const presetCommands = {
	// Adds new copies of the objects and groups of the preset (one undo step) inside a new category named
	// after it. The new objects become the selection
	insertPreset({ offset, preset }: InsertPresetParams): void {
		const { categories, groups, objects } = useEditorStore.getState();
		const { newGroups, newObjects } = createObjectCopies({
			offset,
			sourceGroups: preset.groups,
			sourceObjects: preset.objects,
			targetCategoryIds: [],
		});
		const category = {
			id: crypto.randomUUID(),
			name: getUniqueCategoryName({ categories, name: preset.name }),
		};

		recordChange();
		useEditorStore.setState({
			categories: [...categories, category],
			groups: [...groups, ...newGroups.map((group) => ({ ...group, categoryId: category.id }))],
			// NOTE: Grouped objects follow the category of their group
			objects: [
				...objects,
				...newObjects.map((object) =>
					object.groupId === null ? { ...object, categoryId: category.id } : object,
				),
			],
			selectedObjectIds: newObjects.map(({ id }) => id),
		});
	},

	setPresetThumbnail(presetId: string, imageUrl: string): void {
		usePresetThumbnailsStore.setState({ [presetId]: imageUrl });
	},
};

// --- UTILS ---

type GetUniqueCategoryNameParams = {
	categories: SceneCategory[];
	name: string;
};

// The name, or "{name} {n}" with the lowest `n` from 2 not used yet, e.g. "Cajon basico 2"
function getUniqueCategoryName({ categories, name }: GetUniqueCategoryNameParams): string {
	let uniqueName = name;
	let index = 2;

	while (getCategoryNameError({ categories, name: uniqueName }) === "duplicate") {
		uniqueName = `${name} ${index}`;
		index += 1;
	}

	return uniqueName;
}
