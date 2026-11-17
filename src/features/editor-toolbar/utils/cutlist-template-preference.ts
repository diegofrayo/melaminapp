import { CUTLIST_TEMPLATES, isCutlistTemplate, type CutlistTemplate } from "./cutlist-table";

// NOTE: Never change this key once released, or the users' saved choice is lost
const STORAGE_KEY = "melaminapp:cutlist-template";

// The template chosen last in the cutlist modal, in this browser, or the default ("Madecentro optimizador")
// NOTE: Storage can be unavailable (private windows, blocked site data), so every access is guarded and
//       the default is used instead
export function readCutlistTemplate(): CutlistTemplate {
	try {
		const value = window.localStorage.getItem(STORAGE_KEY);

		return isCutlistTemplate(value) ? value : CUTLIST_TEMPLATES[0];
	} catch {
		return CUTLIST_TEMPLATES[0];
	}
}

export function saveCutlistTemplate(template: CutlistTemplate): void {
	try {
		window.localStorage.setItem(STORAGE_KEY, template);
	} catch {
		// NOTE: The choice just isn't remembered
	}
}
