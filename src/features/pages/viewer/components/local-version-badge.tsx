import { useIntlayer } from "next-intlayer";

import cn from "@diegofrayo-pkg/cn";

import { InlineText } from "~/components/primitive";

// Label in a corner of the viewer when it shows the local draft instead of the cloud save
function LocalVersionBadge(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("viewer-page");

	return (
		<InlineText
			className={localVersionBadgeStyles.badge}
			title={content.localVersionTitle.value}
		>
			{content.localVersion.value}
		</InlineText>
	);
}

// --- STYLES ---

const localVersionBadgeStyles = {
	badge: cn(
		"absolute bottom-4 left-4 rounded-md border border-amber-200 bg-amber-50/95 px-2 py-1 text-xs text-amber-800 shadow-sm",
	),
};

export default LocalVersionBadge;
