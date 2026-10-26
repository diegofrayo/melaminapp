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
};

// Descripción of a piece: `<name part 1> - <finish> - <name part 2> - <notes> - <textured edges>`, in
// uppercase. The name is split at its first ":" ("Estructura: Lateral" → "Estructura", "Lateral"), the
// notes are put on one line, only the textured edges are listed (e.g. "L1 A1"), and empty parts are
// skipped. E.g. "ESTRUCTURA - ROBLE NATURAL - LATERAL - SOME NOTES - L1 L2 A1 A2".
export function getCutlistDescription({
	color,
	edges,
	name,
	notes,
}: GetCutlistDescriptionParams): string {
	const [namePart1, namePart2] = splitName(name);
	const edgeCodes = EDGE_CODES.filter(([edge]) => edges[edge]).map(([, code]) => code);

	return [namePart1, getFinishName(color), namePart2, notes.replace(/\s+/g, " "), edgeCodes.join(" ")]
		.map((part) => part.trim())
		.filter((part) => part !== "")
		.join(" - ")
		.toUpperCase();
}

// --- UTILS ---

// NOTE: Only the first ":" splits the name, so the second part can contain more of them
function splitName(name: string): [string, string] {
	const separatorIndex = name.indexOf(":");

	if (separatorIndex === -1) return [name, ""];

	return [name.slice(0, separatorIndex), name.slice(separatorIndex + 1)];
}
