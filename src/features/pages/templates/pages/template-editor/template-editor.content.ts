import { t, type Dictionary } from "intlayer";

const templateEditorPageContent = {
	key: "template-editor-page",
	content: {
		metadataTitleSuffix: t({ es: "Plantilla | Melaminapp" }),
		back: t({ es: "Volver a las plantillas" }),
		save: t({ es: "Guardar" }),
		saveTitle: t({ es: "Guardar plantilla (Ctrl/⌘ + S)" }),
		saveError: t({ es: "No se pudo guardar la plantilla. Inténtalo de nuevo." }),
		status: {
			unsavedChanges: t({ es: "Cambios sin guardar" }),
			allSaved: t({ es: "Todos los cambios guardados" }),
		},
	},
} satisfies Dictionary;

export default templateEditorPageContent;
