import { getFinishName, type SheetEdge } from "~/features/editor-3d";

// Codes of the edges in the description, in the order of the edge columns. The columns are labelled
// B1/B2 for the left/right edges, but the description uses L1/L2 for them.
const EDGE_CODES: ReadonlyArray<[SheetEdge, string]> = [
	["left", "L1"],
	["right", "L2"],
	["top", "A1"],
	["bottom", "A2"],
];

type GetCutlistDescriptionParams = {
	color: string;
	// Whether each edge has a textured finish ("Con textura")
	edges: Record<SheetEdge, boolean>;
	name: string;
	notes: string;
	// Name of the piece's group when it's in one, otherwise of its category, or "" when it has neither
	parentName: string;
};

// Descripción of a piece: `<group or category> - <finish> - <name> - <notes> - <textured edges>`, in uppercase.
// The notes are put on one line, only the textured edges are listed (e.g. "L1 A1"), and empty parts
// (e.g. no group nor category) are skipped. E.g. "COCINA - ROBLE NATURAL - ESTRUCTURA: LATERAL - SOME NOTES - L1 L2 A1 A2".
export function getCutlistDescription({
	color,
	edges,
	name,
	notes,
	parentName,
}: GetCutlistDescriptionParams): string {
	const edgeCodes = EDGE_CODES.filter(([edge]) => edges[edge]).map(([, code]) => code);

	return [parentName, getFinishName(color), name, getSingleLineNotes(notes), edgeCodes.join(" ")]
		.map((part) => part.trim())
		.filter((part) => part !== "")
		.join(" - ")
		.toUpperCase();
}

// The lines of the notes joined with " - ", skipping the blank ones. E.g. "a\n\nb" gives "a - b".
function getSingleLineNotes(notes: string): string {
	return notes
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => line !== "")
		.join(" - ")
		.replace(/\s+/g, " ");
}
