import { t, type Dictionary } from "intlayer";

const sceneConflictModalContent = {
	key: "scene-conflict-modal",
	content: {
		title: t({ es: "Este proyecto tiene dos versiones distintas" }),
		description: t({
			es: "La versión guardada en este navegador no coincide con la guardada en la nube. Elige cuál quieres conservar; la otra se descartará.",
		}),
		cloudColumn: t({ es: "Nube" }),
		localColumn: t({ es: "Este navegador" }),
		collapsedLines: t({ es: "líneas sin cambios" }),
		keepCloud: t({ es: "Mantener la versión de la nube" }),
		keepLocal: t({ es: "Mantener la versión de este navegador" }),
		saving: t({ es: "Guardando…" }),
		keepCloudError: t({
			es: "No se pudo cargar la versión de la nube. Inténtalo de nuevo o mantén la versión de este navegador.",
		}),
		keepLocalError: t({
			es: "No se pudo guardar la versión de este navegador en la nube. Inténtalo de nuevo o mantén la versión de la nube.",
		}),
	},
} satisfies Dictionary;

export default sceneConflictModalContent;
