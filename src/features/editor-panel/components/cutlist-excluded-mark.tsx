import { useIntlayer } from "next-intlayer";

import { Icon, Tooltip } from "~/components/primitive";

// Muted icon on the rows of the objects list that are left out of the cutlist (a sheet or a group whose
// own "Incluir en la lista de cortes" is unchecked), with a tooltip explaining it
function CutlistExcludedMark(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<Tooltip content={content.objectsList.excludedFromCutlist.value}>
			<span
				aria-label={content.objectsList.excludedFromCutlist.value}
				className="flex shrink-0 items-center px-1 text-neutral-400"
				role="img"
			>
				<Icon
					name="CUTLIST_EXCLUDED"
					size={14}
				/>
			</span>
		</Tooltip>
	);
}

export default CutlistExcludedMark;
