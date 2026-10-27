import { useIntlayer } from "next-intlayer";

import { Box, InlineText, Paragraph, Title } from "~/components/primitive";
import { getFinishName, getObjectDefinition, type BoardSettings } from "~/features/editor-3d";

import { formatBoardsCount, type BoardsGroup as BoardsGroupData } from "../utils/boards-layout";
import BoardDrawing from "./board-drawing";

type BoardsGroupProps = {
	group: BoardsGroupData;
	settings: BoardSettings;
};

// The boards of one type, finish color and thickness: a header with how many boards they take and how much of
// them is used, the boards, and the pieces too big for the board
function BoardsGroup({ group, settings }: BoardsGroupProps): React.ReactElement {
	// --- HOOKS ---
	const content = useIntlayer("boards-layout");

	// --- COMPUTED STATES ---
	const boardsLabel =
		group.boardsCount === 1 ? content.boardsCount.one.value : content.boardsCount.other.value;
	const usagePercentage = Math.round(group.usage * 100);
	const hasUnplacedPieces = group.unplacedPieces.length > 0;
	// NOTE: Wood sheets keep the "<finish> · <thickness>" title; other types put their name first, e.g.
	//       "Tablero ranurado · Blanco · 3 mm"
	const titleParts = [
		...(group.objectType === "wood-sheet" ? [] : [getObjectDefinition(group.objectType).label]),
		getFinishName(group.color),
		`${Math.round(group.thickness)} ${content.settings.unit.value}`,
	];

	return (
		<Box
			as="section"
			className="flex flex-col gap-2"
		>
			<Box
				as="header"
				className="flex items-baseline gap-2"
			>
				<Title
					as="h3"
					className="text-sm font-semibold"
				>
					{titleParts.join(" · ")}
				</Title>
				<InlineText className="text-xs text-neutral-500 tabular-nums">
					{formatBoardsCount(group.boardsCount)} {boardsLabel} · {usagePercentage} % {content.usage}
				</InlineText>
			</Box>
			{hasUnplacedPieces && (
				<Paragraph className="text-xs text-red-600">
					{content.unplacedPieces}{" "}
					{group.unplacedPieces
						.map((row) => `${row.name} (${Math.round(row.width)} × ${Math.round(row.height)})`)
						.join(", ")}
				</Paragraph>
			)}
			<Box className="grid grid-cols-2 gap-4">
				{group.boards.map((board, index) => (
					<BoardDrawing
						// NOTE: Boards have no id, and their order only changes when the whole layout does
						key={index}
						board={board}
						number={index + 1}
						settings={settings}
					/>
				))}
			</Box>
		</Box>
	);
}

export default BoardsGroup;
