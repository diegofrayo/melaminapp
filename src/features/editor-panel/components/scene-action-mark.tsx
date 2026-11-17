import { useIntlayer } from "next-intlayer";

import { Icon, Tooltip } from "~/components/primitive";

// Muted icon on the rows of the objects list that have an action in the viewer (a wood sheet or a group
// whose "Acción" isn't "Ninguna"), with a tooltip explaining it
function SceneActionMark(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<Tooltip content={content.objectsList.hasSceneAction.value}>
			<span
				aria-label={content.objectsList.hasSceneAction.value}
				className="flex shrink-0 items-center px-1 text-neutral-400"
				role="img"
			>
				<Icon
					name="SCENE_ACTION"
					size={14}
				/>
			</span>
		</Tooltip>
	);
}

export default SceneActionMark;
