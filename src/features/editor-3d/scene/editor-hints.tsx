import { Box, InlineText } from "~/components/primitive";

const HINTS = [
	{ keys: "Drag", action: "move" },
	{ keys: "Shift + drag", action: "up / down" },
	{ keys: "Drag a handle", action: "resize" },
	{ keys: "Ctrl/⌘ + click", action: "multi-select" },
	{ keys: "Double click", action: "board in a group" },
	{ keys: "Alt", action: "no snapping" },
	{ keys: "Arrows", action: "nudge" },
	{ keys: "Ctrl/⌘ + C / V", action: "copy / paste" },
	{ keys: "Right drag", action: "pan" },
];

function EditorHints(): React.ReactElement {
	return (
		<Box className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-x-3 gap-y-1 rounded-md bg-white/80 px-3 py-2 text-xs text-neutral-600 backdrop-blur">
			{HINTS.map((hint) => (
				<InlineText key={hint.keys}>
					<kbd className="font-sans font-semibold text-neutral-800">{hint.keys}</kbd> {hint.action}
				</InlineText>
			))}
		</Box>
	);
}

export default EditorHints;
