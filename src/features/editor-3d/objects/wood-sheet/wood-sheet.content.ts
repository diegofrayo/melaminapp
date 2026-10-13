import { t, type Dictionary } from "intlayer";

const woodSheetContent = {
	key: "wood-sheet",
	content: {
		label: t({ es: "Tablero" }),
		width: t({ es: "Ancho" }),
		height: t({ es: "Alto" }),
		thickness: t({ es: "Espesor" }),
		finish: t({ es: "Acabado" }),
		finishes: {
			white: t({ es: "Blanco" }),
			pearlGray: t({ es: "Gris perla" }),
			ashGray: t({ es: "Gris ceniza" }),
			stoneGray: t({ es: "Gris piedra" }),
			slateGray: t({ es: "Gris pizarra" }),
			graphite: t({ es: "Grafito" }),
			black: t({ es: "Negro" }),
			naturalOak: t({ es: "Roble natural" }),
			cherry: t({ es: "Cerezo" }),
			walnut: t({ es: "Nogal" }),
		},
	},
} satisfies Dictionary;

export default woodSheetContent;
