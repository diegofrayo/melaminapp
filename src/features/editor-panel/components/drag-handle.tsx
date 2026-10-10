import { useIntlayer } from "next-intlayer";

import { Box, Icon } from "~/components/primitive";

import type { useSortableListItem } from "../hooks/use-sortable-list-item";

type DragHandleProps = ReturnType<typeof useSortableListItem>["dragHandleProps"];

// Handle to drag a list item. It shows up when the pointer is over its row (`group/row`)
function DragHandle(props: DragHandleProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<Box
			className="flex shrink-0 cursor-grab items-center self-stretch text-neutral-400 opacity-0 group-hover/row:opacity-100 active:cursor-grabbing"
			title={content.objectsList.dragToReorder.value}
			{...props}
		>
			<Icon
				icon="DRAG_HANDLE"
				size={14}
			/>
		</Box>
	);
}

export default DragHandle;
