import { t, type Dictionary } from "intlayer";

const textContent = {
	key: "text",
	content: {
		label: t({ es: "Texto" }),
		width: t({ es: "Ancho" }),
		height: t({ es: "Alto" }),
		fontSize: t({ es: "Tamaño de letra" }),
		color: t({ es: "Color" }),
		hint: t({
			es: "Muestra el nombre del objeto. Cambia el nombre para editar el texto; se ajusta al ancho de su caja.",
		}),
	},
} satisfies Dictionary;

export default textContent;
