import { useIntlayer } from "next-intlayer";

import type { CutlistTableLabels } from "../utils/cutlist-table";

// Texts of the cutlist table (column headers and cell values) for the modal and every export template
export function useCutlistTableLabels(): CutlistTableLabels {
	// --- HOOKS ---
	const content = useIntlayer("cutlist");

	// --- COMPUTED STATES ---
	const { columns, optimizerColumns } = content;

	return {
		columns: {
			color: columns.color.value,
			furniture: columns.furniture.value,
			quantity: columns.quantity.value,
			width: columns.width.value,
			height: columns.height.value,
			description: columns.description.value,
			services: columns.services.value,
			rotate: columns.rotate.value,
			edgePrefix: columns.edgePrefix.value,
			edges: {
				bottom: columns.edges.bottom.value,
				left: columns.edges.left.value,
				right: columns.edges.right.value,
				top: columns.edges.top.value,
			},
		},
		optimizerColumns: {
			width: optimizerColumns.width.value,
			height: optimizerColumns.height.value,
			quantity: optimizerColumns.quantity.value,
			description: optimizerColumns.description.value,
			grain: optimizerColumns.grain.value,
			edges: {
				bottom: optimizerColumns.edges.bottom.value,
				left: optimizerColumns.edges.left.value,
				right: optimizerColumns.edges.right.value,
				top: optimizerColumns.edges.top.value,
			},
			services: optimizerColumns.services.value,
		},
		grainDirections: {
			horizontal: content.grainDirections.horizontal.value,
			vertical: content.grainDirections.vertical.value,
		},
		optimizerEdgeValue: content.optimizerEdgeValue.value,
		no: content.no.value,
		yes: content.yes.value,
	};
}
