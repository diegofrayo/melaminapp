import { t, type Dictionary } from "intlayer";

const homePageContent = {
	key: "home-page",
	content: {
		metadataTitle: t({ es: "Mis proyectos | Melamina 3D" }),
		title: t({ es: "Mis proyectos" }),
		newProject: t({ es: "Nuevo proyecto" }),
		empty: t({ es: "Todavía no tienes proyectos. Crea uno para empezar." }),
		updatedAt: t({ es: "Actualizado el" }),
	},
} satisfies Dictionary;

export default homePageContent;
