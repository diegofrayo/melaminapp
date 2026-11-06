import { t, type Dictionary } from "intlayer";

const viewerObjectDetailsContent = {
	key: "viewer-object-details",
	content: {
		label: t({ es: "Propiedades del objeto" }),
		position: t({ es: "Posición" }),
		size: t({ es: "Tamaño" }),
		width: t({ es: "Ancho" }),
		height: t({ es: "Alto" }),
		thickness: t({ es: "Espesor" }),
	},
} satisfies Dictionary;

export default viewerObjectDetailsContent;
