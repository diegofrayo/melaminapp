import { t, type Dictionary } from "intlayer";

const boardsLayoutContent = {
	key: "boards-layout",
	content: {
		button: t({ es: "Tableros" }),
		title: t({ es: "Tableros" }),
		empty: t({ es: "No hay tableros visibles en la escena." }),
		settings: {
			woodSheetBoard: t({ es: "Tablero de melamina" }),
			groovedBoard: t({ es: "Tablero ranurado" }),
			size: t({ es: "Tamaño" }),
			custom: t({ es: "Personalizado" }),
			length: t({ es: "Largo" }),
			width: t({ es: "Ancho" }),
			kerf: t({ es: "Corte de sierra" }),
			unit: t({ es: "mm" }),
		},
		totalBoards: t({ es: "Tableros necesarios:" }),
		board: t({ es: "Tablero" }),
		halfBoard: t({ es: "(medio)" }),
		boardsCount: {
			one: t({ es: "tablero" }),
			other: t({ es: "tableros" }),
		},
		piecesCount: {
			one: t({ es: "pieza" }),
			other: t({ es: "piezas" }),
		},
		usage: t({ es: "aprovechado" }),
		freeSpace: t({ es: "libre" }),
		unplacedPieces: t({ es: "No caben en el tablero:" }),
		hint: t({
			es: "Medidas en milímetros. La veta del tablero va a lo largo (horizontal en el dibujo) y las piezas no se rotan.",
		}),
		close: t({ es: "Cerrar" }),
	},
} satisfies Dictionary;

export default boardsLayoutContent;
