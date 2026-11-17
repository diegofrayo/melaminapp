import { t, type Dictionary } from "intlayer";

const cutlistContent = {
	key: "cutlist",
	content: {
		button: t({ es: "Lista de cortes" }),
		title: t({ es: "Lista de cortes" }),
		empty: t({ es: "No hay tableros visibles en la escena." }),
		piecesCount: t({ es: "Piezas:" }),
		excludedHeading: t({ es: "Excluidas de la lista de cortes" }),
		groupIdenticalPieces: t({ es: "Agrupar piezas iguales" }),
		joinNarrowPieces: t({ es: "Unir piezas angostas" }),
		stripsLabel: t({ es: "Tiras" }),
		columns: {
			color: t({ es: "Color" }),
			furniture: t({ es: "Mueble" }),
			quantity: t({ es: "Cantidad" }),
			width: t({ es: "Base" }),
			height: t({ es: "Altura" }),
			description: t({ es: "Descripción" }),
			services: t({ es: "Servicios" }),
			rotate: t({ es: "Rotar" }),
			edgePrefix: t({ es: "Canto" }),
			edges: {
				left: t({ es: "B1" }),
				right: t({ es: "B2" }),
				top: t({ es: "A1" }),
				bottom: t({ es: "A2" }),
			},
		},
		optimizerColumns: {
			width: t({ es: "Ancho (mm)" }),
			height: t({ es: "Alto (mm)" }),
			quantity: t({ es: "Cantidad" }),
			description: t({ es: "Descripción" }),
			grain: t({ es: "Veta" }),
			edges: {
				top: t({ es: "Canto Superior" }),
				bottom: t({ es: "Canto Inferior" }),
				left: t({ es: "Canto Izquierdo" }),
				right: t({ es: "Canto Derecho" }),
			},
			services: t({ es: "Servicios" }),
		},
		grainDirections: {
			vertical: t({ es: "Vertical" }),
			horizontal: t({ es: "Horizontal" }),
		},
		// NOTE: Placeholder value for now
		optimizerEdgeValue: t({ es: "EL COLOR" }),
		template: t({ es: "Plantilla" }),
		templates: {
			"madecentro-optimizador": t({ es: "Madecentro optimizador" }),
			"madecentro-legacy": t({ es: "Madecentro legacy" }),
		},
		sizesHint: t({ es: "Medidas en milímetros." }),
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
