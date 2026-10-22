import { useEditorStore } from "../store/editor-store";
import { useInteractionStore } from "../store/interaction-store";
import { getSelectableIds } from "../store/selection";
import { CLEARED_CORNER_MOVE } from "./corner-move-utils";
import { CLEARED_MEASURE_TOOL } from "./measure-utils";
import { CLEARED_PLACEMENT } from "./placement-utils";

const TURNED_OFF_MEASURE_TOOL = { isMeasureToolActive: false, ...CLEARED_MEASURE_TOOL };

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

	// Selects the objects (and their whole groups, as a click does). With the "add" mode, the
	// objects are added to the current selection instead of replacing it.
	selectObjects(objectIds: string[], { mode }: { mode: "replace" | "add" }): void {
		const { objects, selectedObjectIds } = useEditorStore.getState();
		const selectableIds = objects
			.filter((object) => objectIds.includes(object.id))
			.flatMap((object) => getSelectableIds({ object, objects }));
		const newSelectedIds = mode === "add" ? [...selectedObjectIds, ...selectableIds] : selectableIds;

		useEditorStore.setState({ selectedObjectIds: [...new Set(newSelectedIds)] });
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

	// NOTE: Box selection, the moving mode, the "Medir" tool and the placement mode are mutually exclusive:
	// box selection captures left drags, so the moving mode can't move anything while it's on, and the
	// tool and the placement capture left clicks. Turning one on turns the others off (and cancels the
	// corner move, the measurement or the placement in progress, if any)
	setBoxSelectionActive(isActive: boolean): void {
		useInteractionStore.setState({
			isBoxSelectionActive: isActive,
			selectionRectangle: null,
			...(isActive
				? {
						isMovingModeActive: false,
						...CLEARED_CORNER_MOVE,
						...TURNED_OFF_MEASURE_TOOL,
						...CLEARED_PLACEMENT,
					}
				: {}),
		});
	},

	toggleBoxSelection(): void {
		selectionCommands.setBoxSelectionActive(!useInteractionStore.getState().isBoxSelectionActive);
	},

	// NOTE: The moving mode is UI state, so changing it doesn't record a change in the history.
	// Turning it on turns box selection, the "Medir" tool and the placement off (see
	// `setBoxSelectionActive`), and
	// turning it off cancels the corner move in progress, if any
	setMovingModeActive(isActive: boolean): void {
		useInteractionStore.setState({
			isMovingModeActive: isActive,
			...(isActive
				? {
						isBoxSelectionActive: false,
						selectionRectangle: null,
						...TURNED_OFF_MEASURE_TOOL,
						...CLEARED_PLACEMENT,
					}
				: CLEARED_CORNER_MOVE),
		});
	},

	toggleMovingMode(): void {
		selectionCommands.setMovingModeActive(!useInteractionStore.getState().isMovingModeActive);
	},
};
