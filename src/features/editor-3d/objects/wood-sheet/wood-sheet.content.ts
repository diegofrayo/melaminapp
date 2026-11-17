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
		grainDirection: t({ es: "Dirección de la veta" }),
		grainDirections: {
			vertical: t({ es: "Vertical" }),
			horizontal: t({ es: "Horizontal" }),
		},
		edges: t({ es: "Cantos" }),
		edgeNames: {
			top: t({ es: "Superior" }),
			bottom: t({ es: "Inferior" }),
			left: t({ es: "Izquierdo" }),
			right: t({ es: "Derecho" }),
		},
		textured: t({ es: "Con textura" }),
		notes: t({ es: "Notas" }),
		includeInCutlist: t({ es: "Incluir en la lista de cortes" }),
		notesPlaceholder: t({ es: "Notas para el corte de esta pieza…" }),
		services: t({ es: "Servicios" }),
		servicesPlaceholder: t({ es: "Servicios que necesita esta pieza…" }),
		edgeGrainDirections: {
			lengthwise: t({ es: "A lo largo" }),
			crosswise: t({ es: "A lo ancho" }),
		},
	},
} satisfies Dictionary;

export default woodSheetContent;
