import { useIntlayer } from "next-intlayer";

import { Box, Button, InlineText, Paragraph, Tooltip } from "~/components/primitive";
import {
	useSceneBoardSettings,
	useSceneCategories,
	useSceneGroups,
	useSceneObjects,
} from "~/features/editor-3d";

import { formatBoardsCount, getBoardsLayout } from "../utils/boards-layout";
import { getPieceColors } from "../utils/boards-layout-colors";
import { getCutlistRows } from "../utils/cutlist";
import BoardsGroup from "./boards-group";
import BoardsSettings from "./boards-settings";

type BoardsLayoutContentProps = {
	// Event handlers
	onClose: () => void;
};

// Body of the "Tableros" modal: the board settings and the total of boards needed, then the boards of
// each finish color and thickness with the pieces of the cutlist laid out on them (or an empty message)
// NOTE: It's only mounted while the modal is open, so the layout isn't computed on every scene change
//       otherwise
function BoardsLayoutContent({ onClose }: BoardsLayoutContentProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");
	const objects = useSceneObjects();
	const groups = useSceneGroups();
	const categories = useSceneCategories();
	const settings = useSceneBoardSettings();

	// --- COMPUTED STATES ---
	const rows = getCutlistRows({ categories, groups, objects });
	const boardsGroups = getBoardsLayout({ rows, settings });
	const pieceColors = getPieceColors(boardsGroups);
	const totalBoards = boardsGroups.reduce((total, group) => total + group.boardsCount, 0);
	const isEmpty = rows.length === 0;
	// NOTE: The grooved board settings only matter (and only show) when there are grooved boards to cut
	const hasGroovedBoards = rows.some((row) => row.objectType === "grooved-board");

	return (
		<>
			<Box className="flex items-end justify-between gap-4">
				<Box className="flex flex-wrap items-start gap-x-8 gap-y-3">
					<BoardsSettings
						objectType="wood-sheet"
						title={content.settings.woodSheetBoard.value}
					/>
					{hasGroovedBoards && (
						<BoardsSettings
							objectType="grooved-board"
							title={content.settings.groovedBoard.value}
						/>
					)}
				</Box>
				<Paragraph className="pb-1.5 text-sm text-neutral-700">
					{content.totalBoards}{" "}
					<InlineText className="font-semibold tabular-nums">
						{formatBoardsCount(totalBoards)}
					</InlineText>
				</Paragraph>
			</Box>
			{isEmpty && (
				<Paragraph className="py-6 text-center text-sm text-neutral-500">{content.empty}</Paragraph>
			)}
			{isEmpty === false && (
				<Box className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto border-t border-neutral-200 pt-3">
					<Tooltip.Provider>
						{boardsGroups.map((group) => (
							<BoardsGroup
								key={group.id}
								colors={pieceColors}
								group={group}
							/>
						))}
					</Tooltip.Provider>
				</Box>
			)}
			<Box className="flex items-center gap-4">
				<Paragraph className="flex-1 text-xs text-neutral-500">{content.hint}</Paragraph>
				<Button
					variant="PRIMARY"
					onClick={onClose}
				>
					{content.close}
				</Button>
			</Box>
		</>
	);
}

export default BoardsLayoutContent;
