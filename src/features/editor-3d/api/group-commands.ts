import { useEditorStore } from "../store/editor-store";
import { recordChange } from "../store/history-store";
import { GROUP_LABEL } from "./copy-objects";
import { createUniqueName } from "./utils";

export const groupCommands = {
	// Groups the objects into a new piece of furniture. Objects that were in another group are moved
	// out of it, and groups left without objects are removed.
	groupObjects(objectIds: string[]): void {
		const { groups, objects } = useEditorStore.getState();

		if (objectIds.length < 2) return;

		const newGroup = {
			id: crypto.randomUUID(),
			name: createUniqueName({ label: GROUP_LABEL, usedNames: groups.map(({ name }) => name) }),
		};
		const newObjects = objects.map((object) =>
			objectIds.includes(object.id) ? { ...object, groupId: newGroup.id } : object,
		);

		recordChange();
		useEditorStore.setState({
			groups: [...groups, newGroup].filter((group) =>
				newObjects.some((object) => object.groupId === group.id),
			),
			objects: newObjects,
		});
	},

	// Removes the groups of the given objects. The objects stay in the scene, ungrouped.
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
				object.groupId !== null && groupIds.has(object.groupId) ? { ...object, groupId: null } : object,
			),
		});
	},

	renameGroup(groupId: string, name: string): void {
		recordChange({ coalesceKey: `rename-group:${groupId}` });
		useEditorStore.setState((state) => ({
			groups: state.groups.map((group) => (group.id === groupId ? { ...group, name } : group)),
		}));
	},
};
