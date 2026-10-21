import { t, type Dictionary } from "intlayer";

const editorBottomToolbarContent = {
	key: "editor-bottom-toolbar",
	content: {
		label: t({ es: "Barra de herramientas inferior" }),
		measureDistance: t({ es: "Distancia (mm)" }),
	},
} satisfies Dictionary;

export default editorBottomToolbarContent;
