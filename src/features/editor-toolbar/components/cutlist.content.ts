import { t, type Dictionary } from "intlayer";

const cutlistContent = {
	key: "cutlist",
	content: {
		button: t({ es: "Lista de cortes" }),
		title: t({ es: "Lista de cortes" }),
		empty: t({ es: "No hay tableros visibles en la escena." }),
		piecesCount: t({ es: "Piezas:" }),
		groupIdenticalPieces: t({ es: "Agrupar piezas iguales" }),
		columns: {
			name: t({ es: "Nombre" }),
			quantity: t({ es: "Cantidad" }),
			width: t({ es: "Ancho" }),
			height: t({ es: "Alto" }),
			thickness: t({ es: "Espesor" }),
			notes: t({ es: "Notas" }),
			grainDirection: t({ es: "Dirección veta" }),
			edges: {
				left: t({ es: "Canto izq." }),
				right: t({ es: "Canto der." }),
				top: t({ es: "Canto sup." }),
				bottom: t({ es: "Canto inf." }),
			},
		},
		sizesHint: t({ es: "Medidas en milímetros." }),
		grainDirections: {
			vertical: t({ es: "Vertical" }),
			horizontal: t({ es: "Horizontal" }),
		},
		yes: t({ es: "Sí" }),
		no: t({ es: "No" }),
		copy: t({ es: "Copiar" }),
		copied: t({ es: "Copiado" }),
		downloadCSV: t({ es: "Descargar CSV" }),
		close: t({ es: "Cerrar" }),
		fileNameSuffix: t({ es: "lista-de-cortes" }),
	},
} satisfies Dictionary;

export default cutlistContent;
