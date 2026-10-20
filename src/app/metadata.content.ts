import { t, type Dictionary } from "intlayer";

const metadataContent = {
	key: "metadata",
	content: {
		title: t({ es: "Melaminapp" }),
		description: t({ es: "Un editor web sencillo para diseñar muebles de melamina" }),
	},
} satisfies Dictionary;

export default metadataContent;
