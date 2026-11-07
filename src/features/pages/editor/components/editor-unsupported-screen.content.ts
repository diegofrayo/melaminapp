import { t, type Dictionary } from "intlayer";

const editorUnsupportedScreenContent = {
	key: "editor-unsupported-screen",
	content: {
		title: t({ es: "El editor no está disponible en móviles" }),
		description: t({ es: "Ábrelo desde un computador para editar tus proyectos." }),
		signInHint: t({ es: "Inicia sesión para ver tu lista de proyectos." }),
		projectsLink: t({ es: "Ver mis proyectos" }),
		viewerLink: t({ es: "Ver la escena" }),
	},
} satisfies Dictionary;

export default editorUnsupportedScreenContent;
