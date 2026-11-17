import type { SceneAction } from "../actions/scene-action.types";
import type { SceneGroup } from "../objects/scene-object.types";
import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { getObjectCategoryId } from "./category-utils";
import { GROUP_LABEL } from "./copy-objects";
import { excludeGuideIds } from "./utils";

export const groupCommands = {
	// Groups the objects into a new piece of furniture. Objects that were in another group are moved
	// out of it, and groups left without objects are removed. The new group goes to the category shared
	// by all the objects and is named after it, or goes to the root and is named "Mueble" when they're in
	// different ones or in none. No number is added, so names can repeat.
	// NOTE: Guides are never grouped (see `excludeGuideIds`)
	groupObjects(ids: string[]): void {
		const { categories, groups, objects } = useEditorStore.getState();
		const objectIds = excludeGuideIds(ids);

		if (objectIds.length < 2) return;

		const categoryIds = new Set(
			objects
				.filter((object) => objectIds.includes(object.id))
				.map((object) => getObjectCategoryId({ groups, object })),
		);
		const [sharedCategoryId = null] = categoryIds.size === 1 ? categoryIds : [];
		const sharedCategory = categories.find((category) => category.id === sharedCategoryId);
		const newGroup: SceneGroup = {
			id: crypto.randomUUID(),
			name: sharedCategory?.name ?? GROUP_LABEL,
			categoryId: sharedCategoryId,
			isExcludedFromCutlist: false,
			action: null,
		};
		const newObjects = objects.map((object) =>
			objectIds.includes(object.id) ? { ...object, groupId: newGroup.id, categoryId: null } : object,
		);

		recordChange();
		useEditorStore.setState({
			groups: [...groups, newGroup].filter((group) =>
				newObjects.some((object) => object.groupId === group.id),
			),
			objects: newObjects,
		});
	},

	// Removes the groups of the given objects. The objects stay in the scene, ungrouped, in the category
	// of their old group.
	ungroupObjects(objectIds: string[]): void {
		const { groups, objects } = useEditorStore.getState();
		const groupIds = new Set(
			objects.filter((object) => objectIds.includes(object.id)).map(({ groupId }) => groupId),
		);

		if (![...groupIds].some((groupId) => groupId !== null)) return;

		recordChange();
		useEditorStore.setState({
			groups: groups.filter((group) => !groupIds.has(group.id)),
			objects: objects.map((object) =>
				object.groupId !== null && groupIds.has(object.groupId)
					? { ...object, groupId: null, categoryId: getObjectCategoryId({ groups, object }) }
					: object,
			),
		});
	},

	renameGroup(groupId: string, name: string): void {
		recordChange({ coalesceKey: `rename-group:${groupId}` });
		useEditorStore.setState((state) => ({
			groups: state.groups.map((group) => (group.id === groupId ? { ...group, name } : group)),
		}));
	},

	// Leaves every object of the group out of the cutlist, or brings back the ones that aren't left out
	// on their own
	setGroupExcludedFromCutlist(groupId: string, isExcludedFromCutlist: boolean): void {
		const { groups } = useEditorStore.getState();
		const group = groups.find(({ id }) => id === groupId);

		if (group === undefined || group.isExcludedFromCutlist === isExcludedFromCutlist) return;

		recordChange();
		useEditorStore.setState({
			groups: groups.map((item) => (item.id === groupId ? { ...item, isExcludedFromCutlist } : item)),
		});
	},

	// Sets what the group's marker does in the viewer (`null` removes it)
	// NOTE: A drawer is kept even if the group has no telescopic rail: it's inactive until one is added
	//       (see `getGroupActionMotion`)
	setGroupAction(groupId: string, action: SceneAction | null): void {
		const { groups } = useEditorStore.getState();

		if (!groups.some(({ id }) => id === groupId)) return;

		recordChange();
		useEditorStore.setState({
			groups: groups.map((item) => (item.id === groupId ? { ...item, action } : item)),
		});
	},
};
