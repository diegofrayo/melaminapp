import { useIntlayer } from "next-intlayer";

import { Dropdown, Icon, InlineText } from "~/components/primitive";

import { editorCommands } from "../../api";
import { getCreatableObjectDefinitions, getObjectDefinitions } from "../../objects/registry";
import type { SceneObjectType } from "../../objects/scene-object.types";
import { setInsertMenu, useInteractionStore, type InsertMenu } from "../../store/interaction-store";
import SelectionMenuItems from "./selection-menu-items";

// Menu opened by a right click on the 3D view: actions on the current selection, then the objects that
// can be inserted where it was clicked. It's rendered over the canvas, as HTML.
function InsertMenuPopup(): React.ReactElement | null {
	// --- HOOKS ---
	const insertMenu = useInteractionStore((state) => state.insertMenu);

	if (insertMenu === null) return null;

	return <InsertMenuContent insertMenu={insertMenu} />;
}

export default InsertMenuPopup;

// --- COMPONENTS ---

type InsertMenuContentProps = {
	insertMenu: InsertMenu;
};

function InsertMenuContent({ insertMenu }: InsertMenuContentProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("insert-menu");

	// --- COMPUTED STATES ---
	const anchor = getPointAnchor(insertMenu.screenPoint);

	// --- HANDLERS ---
	function handleOpenChange(isOpen: boolean): void {
		if (!isOpen) setInsertMenu(null);
	}

	return (
		<Dropdown
			open
			onOpenChange={handleOpenChange}
		>
			<Dropdown.Popup
				align="start"
				anchor={anchor}
				sideOffset={4}
			>
				{/* NOTE: Besides inserting objects, the menu holds the selection actions of the editor panel */}
				<SelectionMenuItems />
				<InlineText className="block px-4 pt-1.5 pb-1 text-xs font-medium text-neutral-500">
					{content.title}
				</InlineText>
				{getCreatableObjectDefinitions().map((definition) => (
					<InsertMenuItem
						key={definition.type}
						insertMenu={insertMenu}
						type={definition.type}
					/>
				))}
			</Dropdown.Popup>
		</Dropdown>
	);
}

type InsertMenuItemProps = {
	insertMenu: InsertMenu;
	type: SceneObjectType;
};

function InsertMenuItem({ insertMenu, type }: InsertMenuItemProps): React.ReactElement {
	// --- COMPUTED STATES ---
	const { icon, label } = getObjectDefinitions().find((definition) => definition.type === type)!;

	// --- HANDLERS ---
	// NOTE: A measuring tape takes two points, so the clicked one is its start and the placement mode
	//       picks its end. Without a target (e.g. a click on the sky), it picks both, and any other object
	//       is placed as it was before the placement mode (on the floor, to the right of the scene)
	function handleClick(): void {
		if (type === "measuring-tape") {
			editorCommands.startPlacement(
				type,
				insertMenu.target === null ? {} : { start: insertMenu.target.point },
			);
		} else if (insertMenu.target === null) {
			editorCommands.addObject(type);
		} else {
			editorCommands.addObject(type, insertMenu.target);
		}

		setInsertMenu(null);
	}

	return (
		<Dropdown.Item onClick={handleClick}>
			<Icon name={icon} />
			{label}
		</Dropdown.Item>
	);
}

// --- UTILS ---

// Zero-size virtual element at the click point, so the menu opens where the pointer is
function getPointAnchor(point: InsertMenu["screenPoint"]): { getBoundingClientRect: () => DOMRect } {
	return {
		getBoundingClientRect: (): DOMRect => new DOMRect(point.x, point.y, 0, 0),
	};
}
