import { t, type Dictionary } from "intlayer";

const syncProjectButtonContent = {
	key: "sync-project-button",
	content: {
		title: t({ es: "Cargar la versión guardada en la nube" }),
		error: t({ es: "No se pudo cargar el proyecto desde la nube. Inténtalo de nuevo." }),
		dialog: {
			title: t({ es: "¿Cargar la versión de la nube?" }),
			description: t({
				es: "La escena actual se reemplazará por la última versión guardada en la nube. Los cambios sin guardar se perderán y no se podrán deshacer.",
			}),
			cancel: t({ es: "Cancelar" }),
			confirm: t({ es: "Cargar" }),
		},
	},
} satisfies Dictionary;

export default syncProjectButtonContent;
