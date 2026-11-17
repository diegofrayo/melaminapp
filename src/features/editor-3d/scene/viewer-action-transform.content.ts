import { t, type Dictionary } from "intlayer";

const viewerActionTransformContent = {
	key: "viewer-action-transform",
	content: {
		door: {
			open: t({ es: "Abrir puerta" }),
			close: t({ es: "Cerrar puerta" }),
		},
		drawer: {
			open: t({ es: "Abrir cajón" }),
			close: t({ es: "Cerrar cajón" }),
		},
	},
} satisfies Dictionary;

export default viewerActionTransformContent;
