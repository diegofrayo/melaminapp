import { t, type Dictionary } from "intlayer";

const projectControlsContent = {
	key: "project-controls",
	content: {
		defaultProjectName: t({ es: "Proyecto sin título" }),
		rename: t({ es: "Renombrar proyecto" }),
		doubleClickToRename: t({ es: "Doble clic para renombrar" }),
		save: t({ es: "Guardar" }),
		saveTitle: t({ es: "Guardar proyecto (Ctrl/⌘ + S)" }),
		saveError: t({ es: "No se pudo guardar el proyecto. Inténtalo de nuevo." }),
		status: {
			notSaved: t({ es: "Sin guardar" }),
			unsavedChanges: t({ es: "Cambios sin guardar" }),
			allSaved: t({ es: "Todos los cambios guardados" }),
			outOfSync: t({ es: "El proyecto actual no está sincronizado con su versión en la nube" }),
		},
		newProject: {
			title: t({ es: "Guardar como un proyecto nuevo" }),
			name: t({ es: "Nombre del proyecto" }),
			save: t({ es: "Guardar proyecto" }),
		},
	},
} satisfies Dictionary;

export default projectControlsContent;
