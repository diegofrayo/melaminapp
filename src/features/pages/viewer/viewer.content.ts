import { t, type Dictionary } from "intlayer";

const viewerPageContent = {
	key: "viewer-page",
	content: {
		localVersion: t({ es: "Mostrando la versión local" }),
		localVersionTitle: t({
			es: "Esta es la versión guardada en este navegador. Quien abra el enlace en otro dispositivo verá la última versión guardada en la nube.",
		}),
	},
} satisfies Dictionary;

export default viewerPageContent;
