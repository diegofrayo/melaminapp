import { getIntlayer } from "intlayer";

import { MELAMINE_FINISHES } from "./wood-sheet.constants";

// Name of the finish with the given color ("Blanco", "Nogal"…), as in the inspector's finish picker.
// NOTE: A color that isn't one of the finishes (e.g. from a scene file edited by hand) is returned as is
export function getFinishName(color: string): string {
	const finish = MELAMINE_FINISHES.find((item) => item.color.toLowerCase() === color.toLowerCase());

	return finish === undefined ? color : getIntlayer("wood-sheet").finishes[finish.id];
}
