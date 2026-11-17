import { t, type Dictionary } from "intlayer";

const templatesPageContent = {
	key: "templates-page",
	content: {
		metadataTitle: t({ es: "Plantillas | Melaminapp" }),
		title: t({ es: "Plantillas" }),
		description: t({
			es: "Las plantillas que todos ven en el botón «Plantillas» del editor, en este orden (las que no tienen objetos no aparecen). Arrastra una para cambiar el orden.",
		}),
		projects: t({ es: "Mis proyectos" }),
		newTemplate: t({ es: "Nueva plantilla" }),
		empty: t({ es: "Todavía no hay plantillas. Crea una para empezar." }),
		updatedAt: t({ es: "Actualizada el" }),
		dragToReorder: t({ es: "Arrastrar para cambiar el orden" }),
		archiveError: t({ es: "No se pudo archivar la plantilla. Inténtalo de nuevo." }),
		reorderError: t({ es: "No se pudo cambiar el orden. Inténtalo de nuevo." }),
		actions: {
			label: t({ es: "Acciones de la plantilla" }),
			rename: t({ es: "Renombrar" }),
			archive: t({ es: "Archivar" }),
		},
		nameModal: {
			createTitle: t({ es: "Nueva plantilla" }),
			renameTitle: t({ es: "Renombrar plantilla" }),
			name: t({ es: "Nombre" }),
			cancel: t({ es: "Cancelar" }),
			create: t({ es: "Crear" }),
			save: t({ es: "Guardar" }),
			saving: t({ es: "Guardando…" }),
			createError: t({ es: "No se pudo crear la plantilla. Inténtalo de nuevo." }),
			renameError: t({ es: "No se pudo renombrar la plantilla. Inténtalo de nuevo." }),
		},
		unsupportedScreen: {
			title: t({ es: "Las plantillas no están disponibles en móviles" }),
			description: t({ es: "Ábrelas desde un computador para editarlas." }),
			projectsLink: t({ es: "Ver mis proyectos" }),
		},
		archiveDialog: {
			title: t({ es: "¿Archivar" }),
			description: t({
				es: "La plantilla dejará de aparecer en esta lista y en el editor, y ya no se podrá editar.",
			}),
			cancel: t({ es: "Cancelar" }),
			confirm: t({ es: "Archivar" }),
		},
	},
} satisfies Dictionary;

export default templatesPageContent;
