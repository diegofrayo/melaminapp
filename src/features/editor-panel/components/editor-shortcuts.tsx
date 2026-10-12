import { Collapsible } from "@base-ui/react/collapsible";
import { useIntlayer } from "next-intlayer";

import { Box, Icon, InlineText, Title } from "~/components/primitive";
import { EDITOR_SHORTCUTS_LIST } from "~/features/editor-3d";

// Collapsible reference of the mouse and keyboard controls, at the bottom of the panel
function EditorShortcuts(): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("editor-panel");

	return (
		<Collapsible.Root className="mt-auto border-t border-neutral-200">
			<Collapsible.Trigger className="group flex w-full cursor-pointer items-center gap-2 px-4 py-3 text-xs font-semibold tracking-wide text-neutral-500 uppercase hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-500">
				<Icon name="KEYBOARD" />
				{content.shortcuts.title}
				<Icon
					className="ml-auto transition-transform group-data-panel-open:rotate-180"
					name="CHEVRON_DOWN"
				/>
			</Collapsible.Trigger>
			<Collapsible.Panel className="flex flex-col gap-6 px-4 pb-4">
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
			</Collapsible.Panel>
		</Collapsible.Root>
	);
}

export default EditorShortcuts;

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
