import { t, type Dictionary } from "intlayer";

const homePageContent = {
	key: "home-page",
	content: {
		metadataTitle: t({ es: "Mis proyectos | Melaminapp" }),
		title: t({ es: "Mis proyectos" }),
		newProject: t({ es: "Nuevo proyecto" }),
		templates: t({ es: "Plantillas" }),
		empty: t({ es: "Todavía no tienes proyectos. Crea uno para empezar." }),
		updatedAt: t({ es: "Actualizado el" }),
		archiveError: t({ es: "No se pudo archivar el proyecto. Inténtalo de nuevo." }),
		duplicateError: t({ es: "No se pudo duplicar el proyecto. Inténtalo de nuevo." }),
		actions: {
			label: t({ es: "Acciones del proyecto" }),
			view: t({ es: "Ver la escena" }),
			rename: t({ es: "Renombrar" }),
			duplicate: t({ es: "Duplicar" }),
			archive: t({ es: "Archivar" }),
		},
		renameModal: {
			title: t({ es: "Renombrar proyecto" }),
			name: t({ es: "Nombre" }),
			cancel: t({ es: "Cancelar" }),
			save: t({ es: "Guardar" }),
			saving: t({ es: "Guardando…" }),
			error: t({ es: "No se pudo renombrar el proyecto. Inténtalo de nuevo." }),
		},
		archiveDialog: {
			title: t({ es: "¿Archivar" }),
			description: t({
				es: "El proyecto dejará de aparecer en tu lista y ya no se podrá abrir, renombrar ni guardar.",
			}),
			cancel: t({ es: "Cancelar" }),
			confirm: t({ es: "Archivar" }),
		},
	},
} satisfies Dictionary;

export default homePageContent;
