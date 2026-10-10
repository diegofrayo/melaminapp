// Human readable list of the editor controls, to display them in the UI.
// NOTE: Keep it in sync with `use-editor-shortcuts.ts` and the interactions.
export const EDITOR_SHORTCUTS_LIST = [
	{
		title: "Mouse",
		items: [
			{ keys: "Drag", action: "Move" },
			{ keys: "Shift + drag", action: "Move up / down" },
			{ keys: "Drag a handle", action: "Resize" },
			{ keys: "Alt + drag", action: "Move without snapping" },
			{ keys: "Ctrl/⌘ + click", action: "Add to selection" },
			{ keys: "Double click", action: "Select a board in a group" },
			{ keys: "Right drag", action: "Pan the camera" },
		],
	},
	{
		title: "Keyboard",
		items: [
			{ keys: "Arrows", action: "Nudge 10 mm (Shift: 100 mm)" },
			{ keys: "Ctrl/⌘ + C / V", action: "Copy / paste" },
			{ keys: "Ctrl/⌘ + D", action: "Duplicate" },
			{ keys: "Ctrl/⌘ + G", action: "Group (Shift: ungroup)" },
			{ keys: "Ctrl/⌘ + A", action: "Select all" },
			{ keys: "H", action: "Hide / show (Shift: show all)" },
			{ keys: "Delete", action: "Delete" },
			{ keys: "Ctrl/⌘ + Z", action: "Undo (Shift: redo)" },
			{ keys: "Esc", action: "Clear selection" },
		],
	},
] as const;
