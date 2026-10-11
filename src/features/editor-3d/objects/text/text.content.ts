import { t, type Dictionary } from "intlayer";

const textContent = {
	key: "text",
	content: {
		label: t({ es: "Texto" }),
		width: t({ es: "Ancho" }),
		height: t({ es: "Alto" }),
		hint: t({
			es: "Muestra el nombre del objeto. Cambia el nombre para editar el texto; se ajusta al tamaño de su caja.",
		}),
	},
} satisfies Dictionary;

export default textContent;
