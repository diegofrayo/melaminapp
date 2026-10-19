import { Box, InlineText, Title } from "~/components/primitive";
import { EDITOR_SHORTCUTS_LIST } from "~/features/editor-3d";

// Reference of the mouse and keyboard controls, grouped in sections
function ShortcutsList(): React.ReactElement {
	return (
		<Box className="flex flex-col gap-6">
			{EDITOR_SHORTCUTS_LIST.map((section) => (
				<Box
					key={section.title}
					className="flex flex-col gap-2"
				>
					<Title
						as="h3"
						className="text-xs font-medium text-neutral-400"
					>
						{section.title}
					</Title>
					<dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-xs">
						{section.items.map((item) => (
							<ShortcutRow
								key={item.keys}
								action={item.action}
								keys={item.keys}
							/>
						))}
					</dl>
				</Box>
			))}
		</Box>
	);
}

export default ShortcutsList;

// --- COMPONENTS ---

type ShortcutRowProps = {
	action: string;
	keys: string;
};

function ShortcutRow({ action, keys }: ShortcutRowProps): React.ReactElement {
	return (
		<>
			<dt>
				<kbd className="rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 font-sans font-medium whitespace-nowrap text-neutral-700">
					{keys}
				</kbd>
			</dt>
			<dd className="self-center text-neutral-600">
				<InlineText>{action}</InlineText>
			</dd>
		</>
	);
}
