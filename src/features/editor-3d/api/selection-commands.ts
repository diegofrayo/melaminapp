import { useEditorStore } from "../store/editor-store";
import { getSelectableIds } from "../store/selection";

type SelectObjectOptions = {
	// - "replace": selects the object, or its whole group when it belongs to one (a click)
	// - "toggle": adds or removes the object (or its group) from the selection (Ctrl/⌘ + click)
	// - "single": selects only that object, even if it belongs to a group (a double click)
	mode?: "replace" | "toggle" | "single";
};

export const selectionCommands = {
	selectObject(objectId: string, { mode = "replace" }: SelectObjectOptions = {}): void {
		const { objects, selectedObjectIds } = useEditorStore.getState();
		const object = objects.find((objectItem) => objectItem.id === objectId);

		if (!object) return;

		if (mode === "single") {
			useEditorStore.setState({ selectedObjectIds: [objectId] });
			return;
		}

		const selectableIds = getSelectableIds({ object, objects });

		if (mode === "replace") {
			useEditorStore.setState({ selectedObjectIds: selectableIds });
			return;
		}

		const isSelected = selectedObjectIds.includes(objectId);

		useEditorStore.setState({
			selectedObjectIds: isSelected
				? selectedObjectIds.filter((id) => !selectableIds.includes(id))
				: [...selectedObjectIds, ...selectableIds.filter((id) => !selectedObjectIds.includes(id))],
		});
	},

	selectGroup(groupId: string): void {
		useEditorStore.setState((state) => ({
			selectedObjectIds: state.objects
				.filter((object) => object.groupId === groupId)
				.map(({ id }) => id),
		}));
	},

	selectAll(): void {
		useEditorStore.setState((state) => ({ selectedObjectIds: state.objects.map(({ id }) => id) }));
	},

	clearSelection(): void {
		useEditorStore.setState({ selectedObjectIds: [] });
	},
};
