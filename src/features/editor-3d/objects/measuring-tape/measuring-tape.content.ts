import { t, type Dictionary } from "intlayer";

const measuringTapeContent = {
	key: "measuring-tape",
	content: {
		label: t({ es: "Cinta métrica" }),
		length: t({ es: "Longitud" }),
		labelsInterval: t({ es: "Etiquetas cada" }),
		hint: t({
			es: "Úsala como guía para medir. Los tableros se ajustan a sus extremos y puedes rotarla para medir en vertical o en profundidad.",
		}),
	},
} satisfies Dictionary;

export default measuringTapeContent;
