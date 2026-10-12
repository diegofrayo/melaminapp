import { t, type Dictionary } from "intlayer";

const zoomButtonsContent = {
	key: "zoom-buttons",
	content: {
		zoomIn: t({ es: "Acercar" }),
		zoomOut: t({ es: "Alejar" }),
	},
} satisfies Dictionary;

export default zoomButtonsContent;
